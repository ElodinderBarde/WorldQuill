// Landscape around the buildings: the light ground of the built-up area, a patchwork of fields with hedges, forest,
// trees in the gardens, rocks and the town wall. Fields, ground and forest are areas (cheap for the editor); only
// single trees and hedge trees are stamps.

import { ROLE } from './assetRoles.js';
import { FIELD_HEDGE as HEDGE, FIELD_KINDS } from './fieldFill.js';
import { weightedPick } from './random.js';
import {
    boxCorners, crossingSine, lineCrossings, lineLengths, pointInPolygon, polygonArea, polygonCenter, segmentTouchesPolygon,
    shrinkPolygon, subLine,
} from './geometry.js';
import {
    SEGMENT_KIND, addTerrain, areaElement, blobRing, clampToMap, inWater, insideMap, pathElement, preset, sizeWithAspect, tryStamp,
} from './site.js';

const GROUND_SECTORS = 72;
const GROUND_MARGIN_M = { VILLAGE: 12, CITY: 7, RUIN: 10 };
const GROUND_SMOOTHING = 4;
const FIELD_CELL_M = { VILLAGE: [36, 52], CITY: [46, 66], RUIN: [40, 60] };
const FIELD_JITTER = 0.22;
const FIELD_GAP_M = 1.1;
const FIELD_KEEP = 0.9;
const MIN_FIELD_SHARE = 0.2;
const HEDGE_TREE_CHANCE = 0.35;
const HEDGE_TREE_SPACING_M = [5, 9];
const FOREST_EDGE_SPACING_M = 11;
const WALL_STYLE = { color: '#4F4A45', widthM: 3, dash: false, role: 'WALL' };
const WALL_HALF_M = 1.9;
/** Water gate: free wall beside the river (bank and a little more), on each side. */
const WATER_GATE_M = 3;
/** A flat crossing needs a longer gap; the gap is at most 1 / MIN_GATE_SINE times longer. */
const MIN_GATE_SINE = 0.4;
const MIN_WALL_PIECE_M = 2;
/** Upper limits of stamps per type, so the editor stays fast (measured: 2000 elements are fine). */
const MAX_OBJECTS = { VILLAGE: 900, CITY: 1800, RUIN: 900 };
const TREE_SHRINK = 0.45;
const BLOCKED = Object.freeze({ NO: 'NO', PART: 'PART', FULL: 'FULL' });

const objectBudget = (site) => MAX_OBJECTS[site.choices.mapType] - site.objects.length;

/** Road gate: free wall beside a main road, on each side. */
const ROAD_GATE_M = 2;

/**
 * Line of the ring wall around the core (site.wallRing). Planned before the streets: the main roads leave through
 * gates in it and the other streets end before it.
 */
export function planWall(site) {
    const radius = site.radius * site.random.range(0.58, 0.72);
    site.wallRing = blobRing(site, site.center.x, site.center.y, radius, 18, 0.08);
}

/**
 * Ring wall on its planned line; must exist before the buildings, so they keep away from it. Where a main road or a
 * river passes, the wall has a gap (gate, water gate): then it consists of open pieces instead of one closed ring.
 */
export function addWall(site) {
    const ring = site.wallRing;
    const closed = [...ring, ring[0], ring[1]];
    const gates = [...waterGates(site, closed), ...roadGates(site, closed)].sort((a, b) => a.from - b.from);
    if (gates.length === 0) {
        site.index.addLine(closed, WALL_HALF_M, SEGMENT_KIND.WALL, 'wall');
        addTerrain(site, 'wall', pathElement(site, ring, WALL_STYLE, 0.4, true));
        return;
    }
    wallPieces(closed, gates).forEach((piece) => {
        site.index.addLine(piece, WALL_HALF_M, SEGMENT_KIND.WALL, 'wall');
        addTerrain(site, 'wall', pathElement(site, piece, WALL_STYLE, 0.4, false));
    });
}

/** Stretches of the closed wall line (meters along it, { from, to }, sorted) where a river passes. */
function waterGates(site, closed) {
    return site.rivers
        .flatMap((river) => lineCrossings(closed, river.points).map((crossing) => {
            const reach = (river.half + WATER_GATE_M) / Math.max(crossingSine(crossing.angle, crossing.crossedAngle), MIN_GATE_SINE);
            return { from: crossing.along - reach, to: crossing.along + reach };
        }));
}

/** Stretches of the closed wall line where a main road passes (the gates of the town). */
function roadGates(site, closed) {
    return site.streets
        .filter((street) => street.level === 'MAIN')
        .flatMap((street) => lineCrossings(closed, street.points).map((crossing) => {
            const reach = (street.half + ROAD_GATE_M) / Math.max(crossingSine(crossing.angle, crossing.crossedAngle), MIN_GATE_SINE);
            return { from: crossing.along - reach, to: crossing.along + reach };
        }));
}

/** The wall between the gates. The closed line runs twice, so a piece may pass its start point. */
function wallPieces(closed, gates) {
    const lengths = lineLengths(closed);
    const total = lengths[lengths.length - 1];
    const twice = [...closed, ...closed.slice(2)];
    const twiceLengths = lineLengths(twice);
    return gates
        .map((gate, i) => subLine(twice, twiceLengths, gate.to, i + 1 < gates.length ? gates[i + 1].from : gates[0].from + total))
        .filter((piece) => piece && lineLengths(piece).at(-1) >= MIN_WALL_PIECE_M);
}

/** Light ground under the built-up area: a soft outline around the buildings, seen from the center. */
export function addGround(site) {
    const { center, random } = site;
    const margin = GROUND_MARGIN_M[site.choices.mapType];
    const base = Math.min(site.radius * 0.35, 20);
    const radii = new Array(GROUND_SECTORS).fill(base);
    site.buildings.forEach((box) => boxCorners(box).forEach(([x, y]) => {
        const angle = Math.atan2(y - center.y, x - center.x);
        const sector = ((Math.round((angle / (2 * Math.PI)) * GROUND_SECTORS) % GROUND_SECTORS) + GROUND_SECTORS) % GROUND_SECTORS;
        radii[sector] = Math.max(radii[sector], Math.hypot(x - center.x, y - center.y) + margin * random.range(0.8, 1.2));
    }));
    for (let pass = 0; pass < GROUND_SMOOTHING; ++pass) {
        const previous = [...radii];
        previous.forEach((value, i) => {
            const neighbours = (previous[(i + GROUND_SECTORS - 1) % GROUND_SECTORS] + previous[(i + 1) % GROUND_SECTORS]) / 2;
            radii[i] = Math.max(value, neighbours * 0.9);
        });
    }
    const ring = radii.flatMap((radius, i) => {
        const angle = (2 * Math.PI * i) / GROUND_SECTORS;
        let r = radius;
        // Off the water: pull the corner back to the land.
        while (r > base && inWater(site, center.x + Math.cos(angle) * r, center.y + Math.sin(angle) * r)) r *= 0.9;
        return clampToMap(site, center.x + Math.cos(angle) * r, center.y + Math.sin(angle) * r);
    });
    site.ground = ring;
    const id = site.choices.mapType === 'CITY' ? 'town-ground' : 'village-ground';
    addTerrain(site, 'ground', areaElement(site, ring, preset(id), 0.9));
}

/** Patchwork of fields outside the ground: a jittered grid along the first main road, cut where roads cross. */
export function addFields(site) {
    const { random, center } = site;
    const cell = random.range(...FIELD_CELL_M[site.choices.mapType]);
    const angle = site.streets[0]?.angle ?? 0;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const toMap = (u, v) => ({ x: center.x + u * cos - v * sin, y: center.y + u * sin + v * cos });
    const reach = Math.hypot(site.widthM, site.heightM);
    const count = Math.ceil(reach / cell) + 1;
    const vertices = new Map();
    const vertex = (i, j) => {
        const key = `${i},${j}`;
        if (!vertices.has(key)) {
            vertices.set(key, toMap((i + random.range(-FIELD_JITTER, FIELD_JITTER)) * cell, (j + random.range(-FIELD_JITTER, FIELD_JITTER)) * cell));
        }
        return vertices.get(key);
    };
    for (let i = -count; i < count; ++i) {
        for (let j = -count; j < count; ++j) {
            const corners = [vertex(i, j), vertex(i + 1, j), vertex(i + 1, j + 1), vertex(i, j + 1)];
            if (!corners.some((corner) => insideMap(site, corner.x, corner.y, -cell * 0.3))) continue;
            placeField(site, corners, cell, 1);
        }
    }
}

/** One field; a field crossed by a road splits into four smaller fields once. */
function placeField(site, corners, cell, depth) {
    const quad = corners.flatMap((corner) => clampToMap(site, corner.x, corner.y));
    if (polygonArea(quad) < cell * cell * MIN_FIELD_SHARE / (depth === 1 ? 1 : 4)) return;
    const middle = polygonCenter(quad);
    const blocked = fieldBlocked(site, quad, middle);
    if (blocked === BLOCKED.FULL) return;
    if (blocked === BLOCKED.PART || roadCrosses(site, quad, middle, cell)) {
        if (depth === 0) return;
        const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        const [a, b, c, d] = corners;
        const centerPoint = mid(mid(a, c), mid(b, d));
        [[a, mid(a, b), centerPoint, mid(a, d)], [mid(a, b), b, mid(b, c), centerPoint],
            [centerPoint, mid(b, c), c, mid(c, d)], [mid(a, d), centerPoint, mid(c, d), d]]
            .forEach((part) => placeField(site, part, cell, depth - 1));
        return;
    }
    if (!site.random.chance(FIELD_KEEP)) return;
    const shrunk = shrinkPolygon(quad, FIELD_GAP_M);
    addTerrain(site, 'fields', areaElement(site, shrunk, preset(weightedPick(site.random, FIELD_KINDS)), 0.15, HEDGE));
    if (site.random.chance(HEDGE_TREE_CHANCE)) hedgeTrees(site, quad);
}

/** FULL: the middle lies on the ground, in water or forest. PART: only a corner or the ground border touches it. */
function fieldBlocked(site, quad, middle) {
    const inside = (point) => (site.ground && pointInPolygon(point.x, point.y, site.ground)) || inWater(site, point.x, point.y)
        || site.forests.some((ring) => pointInPolygon(point.x, point.y, ring));
    if (inside(middle)) return BLOCKED.FULL;
    const corners = Array.from({ length: quad.length / 2 }, (_, i) => ({ x: quad[2 * i], y: quad[2 * i + 1] }));
    if (corners.some(inside)) return BLOCKED.PART;
    const groundInside = site.ground && Array.from({ length: site.ground.length / 2 }, (_, i) => i)
        .some((i) => pointInPolygon(site.ground[2 * i], site.ground[2 * i + 1], quad));
    return groundInside ? BLOCKED.PART : BLOCKED.NO;
}

function roadCrosses(site, quad, middle, cell) {
    const grown = shrinkPolygon(quad, -2);
    let crossed = false;
    site.index.nearestSegment(middle.x, middle.y, cell, (segment) => {
        if (!crossed && segmentTouchesPolygon(segment.ax, segment.ay, segment.bx, segment.by, grown)) crossed = true;
        return false;
    });
    return crossed;
}

/** Small trees along one edge of a field. */
function hedgeTrees(site, quad) {
    const tree = site.catalog.role(ROLE.TREE, site.random);
    if (!tree) return;
    const edge = site.random.int(0, quad.length / 2 - 1);
    const [ax, ay] = [quad[2 * edge], quad[2 * edge + 1]];
    const next = (edge + 1) % (quad.length / 2);
    const [bx, by] = [quad[2 * next], quad[2 * next + 1]];
    const length = Math.hypot(bx - ax, by - ay);
    for (let along = site.random.range(2, 6); along < length - 2; along += site.random.range(...HEDGE_TREE_SPACING_M)) {
        if (objectBudget(site) <= 0) return;
        const t = along / length;
        const size = sizeWithAspect(site, tree, Math.min(tree.sizeMaxMeters, Math.max(tree.sizeMinMeters, site.random.range(3, 5))));
        const box = { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, ...size, angle: site.random.range(0, 2 * Math.PI) };
        tryStamp(site, tree, box, { gap: -size.w * 0.3, roadGap: 0.5, shrink: TREE_SHRINK });
    }
}

/** Forest masses at the map edge, far from the center, with tree stamps along their border. */
export function addForests(site) {
    const { random, center } = site;
    const count = random.int(1, 3);
    for (let n = 0; n < count; ++n) {
        const candidates = Array.from({ length: 16 }, () => borderPoint(site)).filter((point) => !inWater(site, point.x, point.y));
        if (candidates.length === 0) return;
        const anchor = candidates.reduce((best, point) => (distance(point, center) > distance(best, center) ? point : best));
        const radius = Math.min(site.widthM, site.heightM) * random.range(0.22, 0.4);
        const ring = blobRing(site, anchor.x, anchor.y, radius, 28, 0.28);
        for (let i = 0; i < ring.length; i += 2) {
            // Keep the forest off the built-up area.
            for (let pull = 0; pull < 20 && ((site.ground && pointInPolygon(ring[i], ring[i + 1], site.ground)) || inWater(site, ring[i], ring[i + 1])); ++pull) {
                ring[i] = anchor.x + (ring[i] - anchor.x) * 0.85;
                ring[i + 1] = anchor.y + (ring[i + 1] - anchor.y) * 0.85;
            }
        }
        if (polygonArea(ring) < radius * radius * 0.3) continue;
        site.forests.push(ring);
        addTerrain(site, 'forest', areaElement(site, ring, preset('forest'), 0.9, { color: '#2C4A27', widthM: 0.5 }));
        forestEdge(site, ring);
    }
}

function forestEdge(site, ring) {
    const group = () => site.catalog.role(site.random.chance(0.4) ? ROLE.TREE_GROUP : ROLE.TREE, site.random);
    for (let i = 0; i < ring.length; i += 2) {
        const next = (i + 2) % ring.length;
        const length = Math.hypot(ring[next] - ring[i], ring[next + 1] - ring[i + 1]);
        for (let along = 0; along < length; along += FOREST_EDGE_SPACING_M) {
            const asset = group();
            if (!asset || objectBudget(site) <= 0) return;
            const t = along / length;
            const size = sizeWithAspect(site, asset, Math.min(asset.sizeMaxMeters, Math.max(asset.sizeMinMeters, site.random.range(6, 11))));
            const box = { x: ring[i] + (ring[next] - ring[i]) * t, y: ring[i + 1] + (ring[next + 1] - ring[i + 1]) * t, ...size, angle: site.random.range(0, 2 * Math.PI) };
            tryStamp(site, asset, box, { gap: -size.w * 0.35, roadGap: 0.5, shrink: TREE_SHRINK });
        }
    }
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function borderPoint(site) {
    const along = site.random.next();
    const edge = site.random.int(0, 3);
    if (edge === 0) return { x: along * site.widthM, y: 0 };
    if (edge === 1) return { x: along * site.widthM, y: site.heightM };
    if (edge === 2) return { x: 0, y: along * site.heightM };
    return { x: site.widthM, y: along * site.heightM };
}

/** Trees in the gardens of the settlement (few in a dense core) and some single trees on the meadows. */
export function addTrees(site) {
    const { random, choices } = site;
    const houses = site.buildings.length;
    const inside = { VILLAGE: Math.min(260, houses * 1.4), CITY: Math.min(180, houses * 0.3), RUIN: Math.min(220, houses * 1.6) }[choices.mapType];
    const ground = site.ground;
    if (ground) {
        const box = bounds(ground);
        scatterTrees(site, Math.round(inside), () => ({ x: random.range(box.minX, box.maxX), y: random.range(box.minY, box.maxY) }), (x, y) => {
            if (!pointInPolygon(x, y, ground)) return false;
            // A dense core has hardly any gardens.
            return Math.hypot(x - site.center.x, y - site.center.y) > site.radius * choices.rules.coreShare * 0.9 || random.chance(0.1);
        });
    }
    const meadow = Math.min(80, Math.round((site.widthM * site.heightM) / 3500));
    scatterTrees(site, meadow, () => ({ x: random.range(0, site.widthM), y: random.range(0, site.heightM) }),
        (x, y) => !site.forests.some((ring) => pointInPolygon(x, y, ring)));
}

function scatterTrees(site, count, randomPoint, accept) {
    for (let placed = 0, attempt = 0; placed < count && attempt < count * 6; ++attempt) {
        if (objectBudget(site) <= 0) return;
        const tree = site.catalog.role(site.random.chance(0.75) ? ROLE.TREE : ROLE.TREE_GROUP, site.random) ?? site.catalog.role(ROLE.TREE, site.random);
        if (!tree) return;
        const { x, y } = randomPoint();
        if (!accept(x, y)) continue;
        const longer = Math.min(tree.sizeMaxMeters, Math.max(tree.sizeMinMeters, site.random.range(3, 7)));
        const box = { x, y, ...sizeWithAspect(site, tree, longer), angle: site.random.range(0, 2 * Math.PI) };
        if (tryStamp(site, tree, box, { gap: 0.4, roadGap: 0.6, shrink: TREE_SHRINK })) ++placed;
    }
}

function bounds(flat) {
    const xs = flat.filter((_, i) => i % 2 === 0);
    const ys = flat.filter((_, i) => i % 2 === 1);
    return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

/** Hills and rocks away from the settlement. */
export function addRocks(site) {
    const { random } = site;
    const far = (x, y) => !site.ground || !pointInPolygon(x, y, site.ground);
    [[ROLE.HILL, random.int(2, 4), [15, 40]], [ROLE.ROCK, random.int(10, 25), [1, 4]]].forEach(([role, count, sizes]) => {
        for (let placed = 0, attempt = 0; placed < count && attempt < count * 8; ++attempt) {
            const asset = site.catalog.role(role, random);
            if (!asset || objectBudget(site) <= 0) return;
            const x = random.range(0, site.widthM);
            const y = random.range(0, site.heightM);
            if (!far(x, y)) continue;
            const longer = Math.min(asset.sizeMaxMeters, Math.max(asset.sizeMinMeters, random.range(...sizes)));
            if (tryStamp(site, asset, { x, y, ...sizeWithAspect(site, asset, longer), angle: random.range(0, 2 * Math.PI) }, { gap: 1, roadGap: 1 })) ++placed;
        }
    });
}

/** Rubble between the ruins. */
export function addRubble(site) {
    const { random } = site;
    const count = random.int(8, 20);
    for (let placed = 0, attempt = 0; placed < count && attempt < count * 8; ++attempt) {
        const asset = site.catalog.role(ROLE.RUBBLE, random);
        if (!asset) return;
        const x = site.center.x + random.range(-0.6, 0.6) * site.radius;
        const y = site.center.y + random.range(-0.6, 0.6) * site.radius;
        const longer = Math.min(asset.sizeMaxMeters, Math.max(asset.sizeMinMeters, random.range(2, 6)));
        if (tryStamp(site, asset, { x, y, ...sizeWithAspect(site, asset, longer), angle: random.range(0, 2 * Math.PI) }, { gap: 0.5, roadGap: 0.3 })) ++placed;
    }
}
