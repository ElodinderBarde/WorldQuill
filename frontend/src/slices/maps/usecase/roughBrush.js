// Rock brush: a drawn line becomes an outline that follows it only roughly, like cave walls or the edge of a slope.
// Cave: all passages of a layer form one cave element (walls, the rock outside black). Terrain: each stroke is one
// area with the fill of the area tool. Pure functions, meters.
//
// The outline comes from a grid: a cell is inside when its distance to the line is below the half width, changed by
// noise of the position. Existing cave rings near the stroke are put into the same grid, so a new passage merges with
// them (or cuts them, "Wegnehmen"); rings far away stay as they are.

import { DEFAULT_CLIFF_WIDTH_M } from './cliffPath.js';
import { outlines, softenedLoop } from './generation/cellOutlines.js';
import { createRandom } from './generation/random.js';
import { ELEMENT_TYPE } from './mapDocument.js';
import { simplify } from './strokes.js';

// CLIFF: the stroke becomes a cliff path with the straight cliff stamp (usecase/cliffPath.js), no rough outline.
export const ROUGH_MODE = Object.freeze({ CAVE: 'CAVE', TERRAIN: 'TERRAIN', CLIFF: 'CLIFF' });

// cliffAssetId null: the first straight cliff of the library (cliffPath.cliffTileAssets).
export const DEFAULT_ROUGH_BRUSH = Object.freeze({
    mode: ROUGH_MODE.CAVE, widthM: 4, roughness: 0.5, erase: false, cliffAssetId: null, cliffWidthM: DEFAULT_CLIFF_WIDTH_M,
});

/** Look of a new cave: wall colour and width, colour of the rock outside. */
export const DEFAULT_CAVE_LOOK = Object.freeze({ wallColor: '#3b332b', wallM: 0.6, outsideColor: '#000000' });

/** Width of the drawn stroke in the mode (cliff: band of the cliff picture). Older settings have no cliff width. */
export const roughStrokeWidth = (brush) => (brush.mode === ROUGH_MODE.CLIFF ? brush.cliffWidthM ?? DEFAULT_CLIFF_WIDTH_M : brush.widthM);

export const MIN_ROUGH_WIDTH = 0.5;
export const MAX_ROUGH_WIDTH = 500;
/** Points of the drawn line are at least this share of the width apart. */
export const ROUGH_POINT_STEP = 0.15;
/** Rounding of the new outlines (Chaikin, see shapes.roundCorners). */
export const ROUGH_ROUND = 0.6;

const CELLS_PER_WIDTH = 10;
const MAX_CELLS = 250_000;
const PAD_CELLS = 2;
const LINE_SIMPLIFY = 0.05;
const OUTLINE_SIMPLIFY_CELLS = 0.35;
/** Noise: coarse features of the width of the passage, fine ones of a third of it. */
const FINE_SCALE = 3;
const FINE_WEIGHT = 0.35;
/** Islands and holes smaller than this share of a circle with the half width go. */
const MIN_PIECE_SHARE = 0.25;
const NOISE_SIZE = 256;
const NEIGHBOURS_4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

/** Value noise in -1..1, one lattice point per unit. */
function createNoise(random) {
    const values = Float32Array.from({ length: NOISE_SIZE }, () => random.range(-1, 1));
    const order = Array.from({ length: NOISE_SIZE }, (_, index) => index);
    for (let index = NOISE_SIZE - 1; index > 0; --index) {
        const other = Math.floor(random.next() * (index + 1));
        [order[index], order[other]] = [order[other], order[index]];
    }
    const mask = NOISE_SIZE - 1;
    const at = (x, y) => values[order[(order[x & mask] + y) & mask]];
    return (x, y) => {
        const ix = Math.floor(x);
        const iy = Math.floor(y);
        const fx = smooth(x - ix);
        const fy = smooth(y - iy);
        return lerp(lerp(at(ix, iy), at(ix + 1, iy), fx), lerp(at(ix, iy + 1), at(ix + 1, iy + 1), fx), fy);
    };
}

function boxOf(flat) {
    const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (let index = 0; index < flat.length; index += 2) {
        box.x0 = Math.min(box.x0, flat[index]);
        box.y0 = Math.min(box.y0, flat[index + 1]);
        box.x1 = Math.max(box.x1, flat[index]);
        box.y1 = Math.max(box.y1, flat[index + 1]);
    }
    return box;
}

const grown = (box, by) => ({ x0: box.x0 - by, y0: box.y0 - by, x1: box.x1 + by, y1: box.y1 + by });
const joinedBox = (a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });
const touches = (a, b) => a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1;

/** Rings that touch the box, also through other touching rings (a hole lies inside its outer ring). */
function touchingRings(rings, box) {
    const boxes = rings.map(boxOf);
    const taken = new Set();
    let region = box;
    let added = true;
    while (added) {
        added = false;
        boxes.forEach((ringBox, index) => {
            if (taken.has(index) || !touches(ringBox, region)) return;
            taken.add(index);
            region = joinedBox(region, ringBox);
            added = true;
        });
    }
    return { taken, region };
}

function gridFor(region, widthM) {
    const areaM2 = (region.x1 - region.x0) * (region.y1 - region.y0);
    const cell = Math.max(widthM / CELLS_PER_WIDTH, Math.sqrt(areaM2 / MAX_CELLS));
    const box = grown(region, cell * PAD_CELLS);
    return {
        originX: box.x0, originY: box.y0, cell,
        cols: Math.max(1, Math.ceil((box.x1 - box.x0) / cell)),
        rows: Math.max(1, Math.ceil((box.y1 - box.y0) / cell)),
    };
}

/** Cells inside the rings (even-odd, so holes stay open): crossings of each cell row with the ring edges. */
function ringMask(grid, rings) {
    const mask = new Uint8Array(grid.cols * grid.rows);
    for (let row = 0; row < grid.rows; ++row) {
        const y = grid.originY + (row + 0.5) * grid.cell;
        const crossings = [];
        rings.forEach((ring) => {
            const count = ring.length / 2;
            for (let index = 0; index < count; ++index) {
                const next = (index + 1) % count;
                const [x1, y1, x2, y2] = [ring[2 * index], ring[2 * index + 1], ring[2 * next], ring[2 * next + 1]];
                if ((y1 <= y) !== (y2 <= y)) crossings.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
            }
        });
        crossings.sort((a, b) => a - b);
        for (let pair = 0; pair + 1 < crossings.length; pair += 2) {
            const from = Math.max(0, Math.ceil((crossings[pair] - grid.originX) / grid.cell - 0.5));
            const to = Math.min(grid.cols - 1, Math.floor((crossings[pair + 1] - grid.originX) / grid.cell - 0.5));
            for (let col = from; col <= to; ++col) mask[row * grid.cols + col] = 1;
        }
    }
    return mask;
}

function segmentDistance(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared === 0 ? 0 : Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Cells near the line: distance below the half width, changed by the noise of the cell position. */
function lineMask(grid, line, brush, noise) {
    const mask = new Uint8Array(grid.cols * grid.rows);
    const radius = brush.widthM / 2;
    const reach = radius * (1 + brush.roughness);
    const flat = line.length === 2 ? [...line, ...line] : line;
    const cellOf = (value, origin, limit) => Math.min(limit - 1, Math.max(0, Math.floor((value - origin) / grid.cell)));
    for (let index = 2; index < flat.length; index += 2) {
        const [ax, ay, bx, by] = [flat[index - 2], flat[index - 1], flat[index], flat[index + 1]];
        const col0 = cellOf(Math.min(ax, bx) - reach, grid.originX, grid.cols);
        const col1 = cellOf(Math.max(ax, bx) + reach, grid.originX, grid.cols);
        const row0 = cellOf(Math.min(ay, by) - reach, grid.originY, grid.rows);
        const row1 = cellOf(Math.max(ay, by) + reach, grid.originY, grid.rows);
        for (let row = row0; row <= row1; ++row) {
            for (let col = col0; col <= col1; ++col) {
                const cellIndex = row * grid.cols + col;
                if (mask[cellIndex]) continue;
                const px = grid.originX + (col + 0.5) * grid.cell;
                const py = grid.originY + (row + 0.5) * grid.cell;
                const distance = segmentDistance(px, py, ax, ay, bx, by);
                if (distance >= reach) continue;
                const wobble = (noise(px / brush.widthM, py / brush.widthM)
                    + FINE_WEIGHT * noise((FINE_SCALE * px) / brush.widthM + NOISE_SIZE / 2, (FINE_SCALE * py) / brush.widthM)) / (1 + FINE_WEIGHT);
                if (distance < radius * (1 + brush.roughness * wobble)) mask[cellIndex] = 1;
            }
        }
    }
    return mask;
}

/**
 * Flips small connected pieces of the value (1: islands, 0: holes). Holes are pieces of 0 that do not touch the
 * grid border; fillAllHoles closes every hole, not only the small ones.
 */
function withoutSmallPieces(grid, mask, value, minCells, fillAllHoles = false) {
    const seen = new Uint8Array(mask.length);
    for (let start = 0; start < mask.length; ++start) {
        if (seen[start] || mask[start] !== value) continue;
        const piece = [start];
        seen[start] = 1;
        let border = false;
        for (let head = 0; head < piece.length; ++head) {
            const col = piece[head] % grid.cols;
            const row = Math.floor(piece[head] / grid.cols);
            if (col === 0 || row === 0 || col === grid.cols - 1 || row === grid.rows - 1) border = true;
            NEIGHBOURS_4.forEach(([dx, dy]) => {
                const x = col + dx;
                const y = row + dy;
                if (x < 0 || y < 0 || x >= grid.cols || y >= grid.rows) return;
                const next = y * grid.cols + x;
                if (seen[next] || mask[next] !== value) return;
                seen[next] = 1;
                piece.push(next);
            });
        }
        const flip = value === 1 ? piece.length < minCells : !border && (fillAllHoles || piece.length < minCells);
        if (flip) piece.forEach((cellIndex) => { mask[cellIndex] = 1 - value; });
    }
}

/** Outlines of the mask as rings in meters, with fewer points. */
function maskRings(grid, mask) {
    const filled = new Set();
    mask.forEach((inside, cellIndex) => {
        if (inside) filled.add(cellIndex);
    });
    const tolerance = grid.cell * OUTLINE_SIMPLIFY_CELLS;
    return outlines(grid, filled).map((loop) => {
        const flat = softenedLoop(loop).flatMap(([x, y]) => [grid.originX + x * grid.cell, grid.originY + y * grid.cell]);
        // Douglas-Peucker on the open line that ends on its first point, then without that last point.
        return simplify([...flat, flat[0], flat[1]], tolerance).slice(0, -2);
    }).filter((ring) => ring.length >= 6);
}

/**
 * Rough region along the line. rings: existing rings that may merge with it. erase: the line cuts the rings
 * instead. fillHoles: no holes in the result. Returns all rings: the merged ones plus the untouched old ones.
 */
function roughRegion({ rings, line, brush, seed, erase, fillHoles }) {
    const flatLine = simplify(line, brush.widthM * LINE_SIMPLIFY);
    const reach = (brush.widthM / 2) * (1 + brush.roughness);
    const { taken, region } = touchingRings(rings, grown(boxOf(flatLine), reach));
    const grid = gridFor(region, brush.widthM);
    const old = ringMask(grid, rings.filter((_, index) => taken.has(index)));
    const stroke = lineMask(grid, flatLine, brush, createNoise(createRandom(seed)));
    const mask = old.map((inside, index) => (erase ? (inside && !stroke[index] ? 1 : 0) : (inside || stroke[index] ? 1 : 0)));
    const radiusCells = brush.widthM / 2 / grid.cell;
    const minCells = Math.max(1, Math.round(Math.PI * radiusCells * radiusCells * MIN_PIECE_SHARE));
    withoutSmallPieces(grid, mask, 1, minCells);
    withoutSmallPieces(grid, mask, 0, minCells, fillHoles);
    return [...rings.filter((_, index) => !taken.has(index)), ...maskRings(grid, mask)];
}

/** Rings of the cave after one stroke along the line (flat points in meters). Empty: no cave left. */
export function caveRings(rings, line, brush, seed) {
    return roughRegion({ rings, line, brush, seed, erase: Boolean(brush.erase), fillHoles: false });
}

/** Rings of one terrain piece along the line; holes are closed. */
export function terrainRings(line, brush, seed) {
    return roughRegion({ rings: [], line, brush, seed, erase: false, fillHoles: true });
}

export const isCave = (element) => element?.type === ELEMENT_TYPE.AREA && Boolean(element.cave);

/** The cave element of the layer, or null. */
export const caveOf = (layer) => layer?.elements.find(isCave) ?? null;

/** Cave element: an area without fill; its rings are the open passages, the rest of the map is rock. */
export function createCave(id, rings, look = DEFAULT_CAVE_LOOK) {
    const [points, ...parts] = rings;
    return { id, type: ELEMENT_TYPE.AREA, points, parts, fill: null, stroke: null, round: ROUGH_ROUND, cave: { ...look } };
}

/** The cave with new rings; null when no ring is left. */
export function withCaveRings(cave, rings) {
    if (rings.length === 0) return null;
    const [points, ...parts] = rings;
    return { ...cave, points, parts };
}

/** Terrain piece: an area with the fill and outline of the area tool. */
export function createRoughArea(id, rings, settings) {
    const [points, ...parts] = rings;
    return {
        id,
        type: ELEMENT_TYPE.AREA,
        points,
        parts,
        fill: { ...settings.areaFill },
        stroke: settings.areaStroke ? { color: settings.pathColor, widthM: settings.pathWidthM } : null,
        round: ROUGH_ROUND,
    };
}
