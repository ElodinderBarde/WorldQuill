// World map: continents, seas, climate zones and rivers. The result is areas with the environment types of the regions
// (soft edge, pattern) and river lines, so the user changes it afterwards with the normal tools. Pure functions, meters.
//
// Steps: height field (continent cores + noise) -> sea level for the wanted land share -> temperature (latitude, height,
// climate) and moisture (noise, distance to the sea) -> environment type per cell -> outlines of the connected cells.
// Rivers follow the drainage of a priority flood from the sea, so every river reaches the sea.

import { ELEMENT_TYPE } from '../mapDocument.js';
import { regionFill, regionType } from '../regions.js';

export const LAND_SHARES = Object.freeze([
    { id: 'LOW', label: 'Wenig Land (Inseln)', share: 0.3 },
    { id: 'MID', label: 'Ausgewogen', share: 0.42 },
    { id: 'HIGH', label: 'Viel Land', share: 0.58 },
]);

export const CLIMATES = Object.freeze([
    { id: 'COLD', label: 'Kalt', shift: -0.2 },
    { id: 'TEMPERATE', label: 'Gemässigt', shift: 0 },
    { id: 'WARM', label: 'Warm', shift: 0.2 },
]);

export const RIVER_AMOUNTS = Object.freeze([
    { id: 'NONE', label: 'Keine', count: 0 },
    { id: 'FEW', label: 'Wenige', count: 6 },
    { id: 'MANY', label: 'Viele', count: 14 },
]);

export const MIN_CONTINENTS = 1;
export const MAX_CONTINENTS = 6;

const REGION = Object.freeze({
    SEA: 'sea', ICE: 'ice', TUNDRA: 'tundra', MOUNTAINS: 'mountains', DESERT: 'desert', STEPPE: 'steppe',
    GRASSLAND: 'grassland', FOREST: 'forest', TROPICAL: 'tropical', SWAMP: 'swamp',
});

// Cells across the longer side: fine enough for coasts, few enough for a fast editor (one area per connected zone).
const GRID_CELLS = 160;
const MIN_GRID_CELLS = 24;
const OCTAVES = 5;
const NOISE_BASE_CELLS = 6;
const NOISE_WEIGHT = 0.55;
// Sea along the map edge: share of the shorter side in which the height falls off.
const EDGE_SHARE = 0.08;
const CONTINENT_MARGIN = 0.18;
const CONTINENT_RADIUS = 0.62;
const MOUNTAIN_SHARE = 0.1;
const POLAR_SEA_ICE = 0.1;
// Extra noise for the edge of the sea ice, so the polar ice is no straight band.
const SEA_ICE_NOISE = 0.3;
const SEA_ICE_NOISE_SCALE = 3;
// Soft edge of a generated area in cells: the default of the regions (1/60 of the map) blurs a world map too much.
const FEATHER_CELLS = 0.6;
const ICE_TEMPERATURE = 0.16;
const TUNDRA_TEMPERATURE = 0.3;
const HOT_TEMPERATURE = 0.72;
const HEIGHT_COOLING = 0.45;
const TEMPERATURE_NOISE = 0.12;
const COAST_MOISTURE_CELLS = 0.12;
const SWAMP_MAX_HEIGHT = 0.18;
const SMOOTHING_PASSES = 2;
const MIN_ZONE_CELLS = 6;
const RIVER_MIN_CELLS = 5;
const RIVER_SPACING = 1 / 14;
const RIVER_SOURCE_HEIGHT = 0.45;
const RIVER_WIDTH_SHARE = 0.3;
const RIVER_COLOR = '#3B6E99';
const RIVER_ROUND = 0.85;
const AREA_ROUND = 1;
const FLOOD_STEP = 1e-6;
const NEIGHBOURS_4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const NEIGHBOURS_8 = [...NEIGHBOURS_4, [1, 1], [1, -1], [-1, 1], [-1, -1]];

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** Value noise in [0, 1] with OCTAVES layers; the lattice comes from the seeded random source. */
function createNoise(random) {
    const SIZE = 256;
    const permutation = Array.from({ length: SIZE }, (_, index) => index);
    for (let index = SIZE - 1; index > 0; --index) {
        const other = random.int(0, index);
        [permutation[index], permutation[other]] = [permutation[other], permutation[index]];
    }
    const values = Array.from({ length: SIZE }, () => random.next());
    const lattice = (x, y) => values[permutation[(permutation[x & (SIZE - 1)] + y) & (SIZE - 1)]];
    const single = (x, y) => {
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const sx = smooth(x - x0);
        const sy = smooth(y - y0);
        const top = lattice(x0, y0) + (lattice(x0 + 1, y0) - lattice(x0, y0)) * sx;
        const bottom = lattice(x0, y0 + 1) + (lattice(x0 + 1, y0 + 1) - lattice(x0, y0 + 1)) * sx;
        return top + (bottom - top) * sy;
    };
    return (x, y) => {
        let sum = 0;
        let weight = 0;
        for (let octave = 0; octave < OCTAVES; ++octave) {
            const frequency = 2 ** octave;
            const amplitude = 0.5 ** octave;
            sum += single(x * frequency + octave * 17.3, y * frequency + octave * 31.7) * amplitude;
            weight += amplitude;
        }
        return sum / weight;
    };
}

/** Grid of the map: columns and rows of square cells. */
export function worldGrid(widthM, heightM) {
    const longer = Math.max(widthM, heightM);
    const cellM = longer / GRID_CELLS;
    return {
        cols: Math.max(MIN_GRID_CELLS, Math.round(widthM / cellM)),
        rows: Math.max(MIN_GRID_CELLS, Math.round(heightM / cellM)),
    };
}

/** Height per cell in [0, 1]: continent cores with a soft fall-off plus noise, low along the map edge. */
function heightField(grid, continents, random) {
    const { cols, rows } = grid;
    const noise = createNoise(random);
    const cores = Array.from({ length: continents }, () => ({
        x: random.range(CONTINENT_MARGIN, 1 - CONTINENT_MARGIN),
        y: random.range(CONTINENT_MARGIN, 1 - CONTINENT_MARGIN),
        radius: CONTINENT_RADIUS / Math.sqrt(continents) * random.range(0.75, 1.15),
    }));
    const aspect = cols / rows;
    const shorter = Math.min(cols, rows);
    const heights = new Float64Array(cols * rows);
    for (let row = 0; row < rows; ++row) {
        for (let col = 0; col < cols; ++col) {
            const u = (col + 0.5) / cols;
            const v = (row + 0.5) / rows;
            const core = Math.max(...cores.map((center) => {
                const dx = (u - center.x) * aspect;
                const dy = v - center.y;
                return 1 - Math.hypot(dx, dy) / center.radius;
            }));
            const edge = Math.min(col, row, cols - 1 - col, rows - 1 - row) / (shorter * EDGE_SHARE);
            const value = (1 - NOISE_WEIGHT) * core + NOISE_WEIGHT * noise(u * NOISE_BASE_CELLS * aspect, v * NOISE_BASE_CELLS);
            heights[row * cols + col] = value * Math.min(1, edge);
        }
    }
    return heights;
}

/** Value below which the given share of the values lies. */
function quantile(values, share) {
    const sorted = Float64Array.from(values).sort();
    return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(share * sorted.length)))];
}

/** Steps (in cells) from every cell to the nearest sea cell (breadth-first search). */
function seaDistance(grid, isSea) {
    const { cols, rows } = grid;
    const distance = new Int32Array(cols * rows).fill(-1);
    const queue = [];
    isSea.forEach((sea, index) => {
        if (sea) {
            distance[index] = 0;
            queue.push(index);
        }
    });
    for (let head = 0; head < queue.length; ++head) {
        const index = queue[head];
        const col = index % cols;
        const row = Math.floor(index / cols);
        NEIGHBOURS_4.forEach(([dx, dy]) => {
            const x = col + dx;
            const y = row + dy;
            if (x < 0 || y < 0 || x >= cols || y >= rows) return;
            const next = y * cols + x;
            if (distance[next] >= 0) return;
            distance[next] = distance[index] + 1;
            queue.push(next);
        });
    }
    return distance;
}

/** Environment type of a land cell. height: 0 at the coast, 1 at the highest cell. */
function landRegion({ temperature, moisture, height, mountain }) {
    if (temperature < ICE_TEMPERATURE) return REGION.ICE;
    if (mountain) return REGION.MOUNTAINS;
    if (temperature < TUNDRA_TEMPERATURE) return REGION.TUNDRA;
    if (temperature > HOT_TEMPERATURE) {
        if (moisture < 0.3) return REGION.DESERT;
        if (moisture < 0.48) return REGION.STEPPE;
        if (moisture > 0.68) return REGION.TROPICAL;
        return REGION.GRASSLAND;
    }
    if (moisture < 0.25) return REGION.STEPPE;
    if (moisture > 0.74 && height < SWAMP_MAX_HEIGHT) return REGION.SWAMP;
    if (moisture > 0.52) return REGION.FOREST;
    return REGION.GRASSLAND;
}

/** Most frequent type among the 8 neighbours that pass the filter; null without such a neighbour. */
function neighbourMajority(grid, regions, index, accept) {
    const { cols, rows } = grid;
    const col = index % cols;
    const row = Math.floor(index / cols);
    const counts = new Map();
    NEIGHBOURS_8.forEach(([dx, dy]) => {
        const x = col + dx;
        const y = row + dy;
        if (x < 0 || y < 0 || x >= cols || y >= rows) return;
        const region = regions[y * cols + x];
        if (accept(region)) counts.set(region, (counts.get(region) ?? 0) + 1);
    });
    let best = null;
    counts.forEach((count, region) => {
        if (best === null || count > counts.get(best)) best = region;
    });
    return best;
}

/** Land cells take the most frequent land type around them: fewer single cells, calmer zones. Sea stays sea. */
function smoothLand(grid, regions) {
    const isLand = (region) => region !== REGION.SEA;
    let current = regions;
    for (let pass = 0; pass < SMOOTHING_PASSES; ++pass) {
        current = current.map((region, index) => (isLand(region) ? neighbourMajority(grid, current, index, isLand) ?? region : region));
    }
    return current;
}

/** Connected cells of the same type (4 neighbours): [{ region, cells }]. */
function zonesOf(grid, regions) {
    const { cols, rows } = grid;
    const zone = new Int32Array(cols * rows).fill(-1);
    const zones = [];
    regions.forEach((region, start) => {
        if (zone[start] >= 0) return;
        const cells = [start];
        zone[start] = zones.length;
        for (let head = 0; head < cells.length; ++head) {
            const index = cells[head];
            const col = index % cols;
            const row = Math.floor(index / cols);
            NEIGHBOURS_4.forEach(([dx, dy]) => {
                const x = col + dx;
                const y = row + dy;
                if (x < 0 || y < 0 || x >= cols || y >= rows) return;
                const next = y * cols + x;
                if (zone[next] >= 0 || regions[next] !== region) return;
                zone[next] = zones.length;
                cells.push(next);
            });
        }
        zones.push({ region, cells });
    });
    return zones;
}

/** Tiny zones take the most frequent type around them (a single sea cell inside land becomes land and back). */
function withoutTinyZones(grid, regions) {
    const result = [...regions];
    zonesOf(grid, regions).filter((zone) => zone.cells.length < MIN_ZONE_CELLS).forEach((zone) => {
        const around = zone.cells.map((index) => neighbourMajority(grid, result, index, (region) => region !== zone.region))
            .filter(Boolean);
        if (around.length === 0) return;
        const counts = new Map();
        around.forEach((region) => counts.set(region, (counts.get(region) ?? 0) + 1));
        const replacement = [...counts].sort((left, right) => right[1] - left[1])[0][0];
        zone.cells.forEach((index) => {
            result[index] = replacement;
        });
    });
    return result;
}

/**
 * The zone with its holes filled, as a set of cells: what lies inside the zone (a lake, a forest) is drawn later as a
 * smaller area on top, so the outline needs no holes.
 */
function filledCells(grid, cells) {
    const { cols } = grid;
    const inside = new Set(cells);
    const xs = cells.map((index) => index % cols);
    const ys = cells.map((index) => Math.floor(index / cols));
    const minX = Math.min(...xs) - 1;
    const maxX = Math.max(...xs) + 1;
    const minY = Math.min(...ys) - 1;
    const maxY = Math.max(...ys) + 1;
    const key = (x, y) => y * cols + x;
    const outside = new Set();
    const queue = [[minX, minY]];
    outside.add(`${minX},${minY}`);
    for (let head = 0; head < queue.length; ++head) {
        const [x, y] = queue[head];
        NEIGHBOURS_4.forEach(([dx, dy]) => {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < minX || ny < minY || nx > maxX || ny > maxY) return;
            const id = `${nx},${ny}`;
            if (outside.has(id)) return;
            const inGrid = nx >= 0 && ny >= 0 && nx < cols && ny < grid.rows;
            if (inGrid && inside.has(key(nx, ny))) return;
            outside.add(id);
            queue.push([nx, ny]);
        });
    }
    const filled = new Set();
    for (let y = Math.max(0, minY); y <= Math.min(grid.rows - 1, maxY); ++y) {
        for (let x = Math.max(0, minX); x <= Math.min(cols - 1, maxX); ++x) {
            if (!outside.has(`${x},${y}`)) filled.add(key(x, y));
        }
    }
    return filled;
}

/**
 * Outlines of a set of cells as loops of cell corners (x, y in cells). Each boundary edge has the cells on its right
 * (y points down); a corner where two cells only touch diagonally can split one outline into two loops.
 */
function outlines(grid, filled) {
    const { cols } = grid;
    const has = (x, y) => x >= 0 && y >= 0 && x < cols && y < grid.rows && filled.has(y * cols + x);
    const edges = new Map();
    const addEdge = (x1, y1, x2, y2) => {
        const from = `${x1},${y1}`;
        if (!edges.has(from)) edges.set(from, []);
        edges.get(from).push([x2, y2]);
    };
    filled.forEach((index) => {
        const x = index % cols;
        const y = Math.floor(index / cols);
        if (!has(x, y - 1)) addEdge(x, y, x + 1, y);
        if (!has(x + 1, y)) addEdge(x + 1, y, x + 1, y + 1);
        if (!has(x, y + 1)) addEdge(x + 1, y + 1, x, y + 1);
        if (!has(x - 1, y)) addEdge(x, y + 1, x, y);
    });
    const loops = [];
    edges.forEach((targets, start) => {
        while (targets.length > 0) {
            const loop = [start.split(',').map(Number)];
            let next = targets.pop();
            while (`${next[0]},${next[1]}` !== start) {
                loop.push(next);
                const onward = edges.get(`${next[0]},${next[1]}`);
                if (!onward || onward.length === 0) break;
                next = onward.pop();
            }
            if (loop.length >= 4) loops.push(loop);
        }
    });
    return loops;
}

/** Midpoints of the loop edges without points on a straight line: the steps of the grid become diagonals. */
function softenedLoop(loop) {
    const midpoints = loop.map((point, index) => {
        const next = loop[(index + 1) % loop.length];
        return [(point[0] + next[0]) / 2, (point[1] + next[1]) / 2];
    });
    return midpoints.filter((point, index) => {
        const previous = midpoints[(index + midpoints.length - 1) % midpoints.length];
        const next = midpoints[(index + 1) % midpoints.length];
        const cross = (point[0] - previous[0]) * (next[1] - point[1]) - (point[1] - previous[1]) * (next[0] - point[0]);
        return Math.abs(cross) > 1e-9;
    });
}

/** Lowest neighbour first: a binary heap of [height, index]. */
function createHeap() {
    const items = [];
    const swap = (left, right) => {
        [items[left], items[right]] = [items[right], items[left]];
    };
    return {
        get size() { return items.length; },
        push(item) {
            items.push(item);
            let index = items.length - 1;
            while (index > 0) {
                const parent = (index - 1) >> 1;
                if (items[parent][0] <= items[index][0]) break;
                swap(parent, index);
                index = parent;
            }
        },
        pop() {
            const top = items[0];
            const last = items.pop();
            if (items.length > 0) {
                items[0] = last;
                let index = 0;
                for (;;) {
                    const left = 2 * index + 1;
                    const right = left + 1;
                    let smallest = index;
                    if (left < items.length && items[left][0] < items[smallest][0]) smallest = left;
                    if (right < items.length && items[right][0] < items[smallest][0]) smallest = right;
                    if (smallest === index) break;
                    swap(smallest, index);
                    index = smallest;
                }
            }
            return top;
        },
    };
}

/**
 * Direction of the water for every land cell (priority flood from the sea): the cell it flows into. Hollows fill up,
 * so the water of every land cell reaches the sea.
 */
function drainage(grid, heights, isSea) {
    const { cols, rows } = grid;
    const downstream = new Int32Array(cols * rows).fill(-1);
    const level = Float64Array.from(heights);
    const done = new Uint8Array(cols * rows);
    const heap = createHeap();
    isSea.forEach((sea, index) => {
        if (!sea) return;
        done[index] = 1;
        heap.push([heights[index], index]);
    });
    while (heap.size > 0) {
        const [height, index] = heap.pop();
        const col = index % cols;
        const row = Math.floor(index / cols);
        NEIGHBOURS_8.forEach(([dx, dy]) => {
            const x = col + dx;
            const y = row + dy;
            if (x < 0 || y < 0 || x >= cols || y >= rows) return;
            const next = y * cols + x;
            if (done[next]) return;
            done[next] = 1;
            level[next] = Math.max(heights[next], height + FLOOD_STEP);
            downstream[next] = index;
            heap.push([level[next], next]);
        });
    }
    return downstream;
}

/** River courses as lists of cells from a source (not in ice) to the sea; a river ends where it meets an earlier one. */
function riverCourses(grid, context, count, random) {
    if (count === 0) return [];
    const { cols } = grid;
    const { isSea, landHeight, moisture, downstream, regions } = context;
    const spacing = Math.max(2, Math.round(Math.max(cols, grid.rows) * RIVER_SPACING));
    const sources = [];
    // Random order of the cells: one random key per cell.
    const candidates = [...landHeight.keys()].map((index) => [random.next(), index])
        .sort((left, right) => left[0] - right[0]).map(([, index]) => index);
    candidates.forEach((index) => {
        if (sources.length >= count || isSea[index] || regions[index] === REGION.ICE) return;
        if (landHeight[index] < RIVER_SOURCE_HEIGHT || moisture[index] < 0.35) return;
        const col = index % cols;
        const row = Math.floor(index / cols);
        const near = sources.some((other) => Math.hypot(other % cols - col, Math.floor(other / cols) - row) < spacing);
        if (!near) sources.push(index);
    });
    const used = new Set();
    return sources.map((source) => {
        const course = [];
        let index = source;
        while (index >= 0) {
            course.push(index);
            if (isSea[index] || used.has(index)) break;
            index = downstream[index];
        }
        course.forEach((cell) => used.add(cell));
        return course;
    }).filter((course) => course.length >= RIVER_MIN_CELLS);
}

/**
 * Generates the world map. choices: { landShare (id of LAND_SHARES), climate (id of CLIMATES), continents (1-6),
 * rivers (id of RIVER_AMOUNTS) }. Returns { terrain: [areas], rivers: [lines], report }; the areas are ordered from the
 * largest to the smallest, so a zone inside another one lies on top of it.
 */
export function generateWorld({ widthM, heightM, choices, random, newId }) {
    const grid = worldGrid(widthM, heightM);
    const { cols, rows } = grid;
    const cellW = widthM / cols;
    const cellH = heightM / rows;
    const share = (LAND_SHARES.find((entry) => entry.id === choices.landShare) ?? LAND_SHARES[1]).share;
    const climate = (CLIMATES.find((entry) => entry.id === choices.climate) ?? CLIMATES[1]).shift;
    const continents = Math.min(MAX_CONTINENTS, Math.max(MIN_CONTINENTS, Math.round(choices.continents ?? 2)));
    const riverCount = (RIVER_AMOUNTS.find((entry) => entry.id === choices.rivers) ?? RIVER_AMOUNTS[1]).count;

    const heights = heightField(grid, continents, random);
    const seaLevel = quantile(heights, 1 - share);
    const isSea = Array.from(heights, (height) => height <= seaLevel);
    const landHeights = heights.filter((_, index) => !isSea[index]);
    const top = landHeights.length > 0 ? Math.max(...landHeights) : 1;
    const mountainLevel = landHeights.length > 0 ? quantile(landHeights, 1 - MOUNTAIN_SHARE) : Infinity;
    const landHeight = Array.from(heights, (height, index) => (isSea[index] ? 0 : (height - seaLevel) / Math.max(top - seaLevel, FLOOD_STEP)));
    const distance = seaDistance(grid, isSea);
    const moistureNoise = createNoise(random);
    const temperatureNoise = createNoise(random);
    const coastCells = Math.max(cols, rows) * COAST_MOISTURE_CELLS;

    const moisture = Array.from(heights, (_, index) => {
        const u = (index % cols + 0.5) / cols;
        const v = (Math.floor(index / cols) + 0.5) / rows;
        const coast = 1 - Math.min(1, distance[index] / coastCells);
        return clamp01(0.6 * moistureNoise(u * NOISE_BASE_CELLS, v * NOISE_BASE_CELLS) + 0.4 * coast);
    });
    const regions = Array.from(heights, (height, index) => {
        const u = (index % cols + 0.5) / cols;
        const v = (Math.floor(index / cols) + 0.5) / rows;
        const latitude = Math.abs(v - 0.5) * 2;
        const temperature = 1 - latitude - HEIGHT_COOLING * landHeight[index] + climate
            + TEMPERATURE_NOISE * (temperatureNoise(u * NOISE_BASE_CELLS, v * NOISE_BASE_CELLS) - 0.5);
        if (isSea[index]) {
            const iceEdge = SEA_ICE_NOISE * (temperatureNoise(u * NOISE_BASE_CELLS * SEA_ICE_NOISE_SCALE, v * NOISE_BASE_CELLS * SEA_ICE_NOISE_SCALE) - 0.5);
            return temperature + iceEdge < POLAR_SEA_ICE ? REGION.ICE : REGION.SEA;
        }
        return landRegion({ temperature, moisture: moisture[index], height: landHeight[index], mountain: height >= mountainLevel });
    });
    const finalRegions = withoutTinyZones(grid, smoothLand(grid, regions));

    const mapSize = { widthM, heightM };
    const toMeters = ([x, y]) => [Math.min(widthM, Math.max(0, x * cellW)), Math.min(heightM, Math.max(0, y * cellH))];
    const featherM = Math.min(cellW, cellH) * FEATHER_CELLS;
    const onBorder = (index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        return col === 0 || row === 0 || col === cols - 1 || row === rows - 1;
    };
    const areas = zonesOf(grid, finalRegions).flatMap((zone) => {
        const filled = filledCells(grid, zone.cells);
        // A soft edge at the map border would blur beyond the map.
        const fill = { ...regionFill(regionType(zone.region), mapSize), featherM: zone.cells.some(onBorder) ? 0 : featherM };
        return outlines(grid, filled).map((loop) => ({
            size: filled.size,
            element: {
                id: newId(), type: ELEMENT_TYPE.AREA, points: softenedLoop(loop).flatMap(toMeters), round: AREA_ROUND, stroke: null, fill,
            },
        }));
    }).filter((area) => area.element.points.length >= 6)
        .sort((left, right) => right.size - left.size)
        .map((area) => area.element);

    // Water as drawn: the smoothing turned tiny lakes into land, a river must not end there.
    const isDrawnSea = finalRegions.map((region, index) => region === REGION.SEA || (isSea[index] && region === REGION.ICE));
    const downstream = drainage(grid, heights, isDrawnSea);
    const center = (index) => [((index % cols) + 0.5) * cellW, (Math.floor(index / cols) + 0.5) * cellH];
    const riverWidth = Math.min(cellW, cellH) * RIVER_WIDTH_SHARE;
    const rivers = riverCourses(grid, { isSea: isDrawnSea, landHeight, moisture, downstream, regions: finalRegions }, riverCount, random).map((course) => ({
        id: newId(),
        type: ELEMENT_TYPE.PATH,
        points: course.flatMap(center),
        closed: false,
        style: { color: RIVER_COLOR, widthM: riverWidth, dash: false, role: 'RIVER' },
        round: RIVER_ROUND,
    }));

    const landCells = isSea.filter((sea) => !sea).length;
    return {
        terrain: areas,
        rivers,
        report: {
            areas: areas.length,
            rivers: rivers.length,
            landPercent: Math.round((landCells / isSea.length) * 100),
            continents,
        },
    };
}
