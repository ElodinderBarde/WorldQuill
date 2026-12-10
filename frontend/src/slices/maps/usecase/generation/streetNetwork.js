// Street network of a settlement: main roads from the center to the map edges, streets that branch off them and end
// on another street (that closes blocks), and in a city short lanes in the core. Every street grows step by step
// with a slowly turning heading, so it curves a little and never zigzags.

import { pointAlong, lineLengths, pointInPolygon } from './geometry.js';
import { SEGMENT_KIND, addTerrain, clampToMap, insideMap, pathElement } from './site.js';

export const STREET_LEVEL = Object.freeze({ MAIN: 'MAIN', STREET: 'STREET', LANE: 'LANE' });

const STEP_M = { MAIN: 12, STREET: 8, LANE: 6 };
const CURL = { MAIN: 0.07, STREET: 0.13, LANE: 0.16 };
const WIDTH_SHARE = { MAIN: 1, STREET: 0.72, LANE: 0.5 };
const MIN_LANE_WIDTH_M = 2.2;
/** A growing street joins another street that comes this close. */
const JOIN_M = 7;
/** A new street needs this much space to other streets at its start (no parallel streets side by side). */
const START_CLEARANCE_M = 9;
const START_PROBE_M = 12;
const MIN_STREET_M = 14;
/** Main roads keep their direction: share of the deviation that pulls the heading back each step. */
const MAIN_PULL = 0.25;
const BRANCH_TURN = 0.4;
const ROAD_COLOR = { VILLAGE: '#a89276', CITY: '#8d8578', RUIN: '#9a8a70' };
const TERRAIN_PART = { MAIN: 'roads', STREET: 'streets', LANE: 'lanes' };

/** Builds all streets into site.streets ({ id, points, half, level, angle }) and their paths into the terrain. */
export function buildStreets(site) {
    const { random, choices } = site;
    const { rules } = choices;
    const count = random.int(...rules.mainRoads);
    const base = random.range(0, 2 * Math.PI);
    const mains = [];
    for (let i = 0; i < count; ++i) {
        // Two roads: one road through the settlement, a little bent. More roads: spread around, with jitter.
        const spread = count === 2 ? Math.PI : (2 * Math.PI) / count;
        const angle = base + i * spread + random.range(-0.3, 0.3) * (count === 2 ? 0.6 : spread / Math.PI);
        const street = grow(site, { start: site.center, heading: angle, level: STREET_LEVEL.MAIN, owner: `m${i}`, maxLength: Infinity });
        if (street) mains.push(street);
    }
    const streets = branchFrom(site, mains, {
        level: STREET_LEVEL.STREET, spacing: rules.streetSpacingM, chance: rules.branchChance,
        reach: site.radius * 1.1, length: [0.35, 0.85], limit: 1.25,
    });
    if (rules.lanes) {
        branchFrom(site, streets, {
            level: STREET_LEVEL.LANE, spacing: [rules.streetSpacingM[0] + 6, rules.streetSpacingM[1] + 10], chance: 0.55,
            reach: site.radius * 0.95, length: [0.15, 0.35], limit: 1.05,
        });
    }
    return mains;
}

/** Streets of one level branching off the parent streets on both sides. */
function branchFrom(site, parents, { level, spacing, chance, reach, length, limit }) {
    const { random, center } = site;
    const created = [];
    parents.forEach((parent) => {
        const lengths = lineLengths(parent.points);
        const startAt = parent.level === STREET_LEVEL.MAIN ? (site.plazas[0]?.radius ?? 0) + spacing[0] * 0.6 : spacing[0] * 0.5;
        for (let along = startAt; ; along += random.range(...spacing)) {
            const spot = pointAlong(parent.points, lengths, along);
            if (!spot || Math.hypot(spot.x - center.x, spot.y - center.y) > reach) break;
            [1, -1].forEach((side) => {
                if (!random.chance(chance)) return;
                const heading = spot.angle + side * (Math.PI / 2 + random.range(-BRANCH_TURN, BRANCH_TURN));
                const street = grow(site, {
                    start: spot, heading, level, owner: `${level[0]}${site.streets.length}`, parent: parent.id,
                    maxLength: site.radius * random.range(...length) + MIN_STREET_M, limitRadius: site.radius * limit,
                });
                if (street) created.push(street);
            });
        }
    });
    return created;
}

/** Grows one street; null when it stays too short. Adds it to the site, the index and the terrain. */
function grow(site, { start, heading, level, owner, parent = null, maxLength, limitRadius = Infinity }) {
    const { random, center, index } = site;
    const half = Math.max(level === STREET_LEVEL.MAIN ? 0 : MIN_LANE_WIDTH_M, site.choices.rules.roadWidthM * WIDTH_SHARE[level]) / 2;
    const step = STEP_M[level];
    const main = level === STREET_LEVEL.MAIN;
    const otherStreet = (segment) => segment.kind === SEGMENT_KIND.ROAD && segment.owner !== owner;
    if (!main) {
        const probe = { x: start.x + Math.cos(heading) * START_PROBE_M, y: start.y + Math.sin(heading) * START_PROBE_M };
        if (!insideMap(site, probe.x, probe.y, 2)) return null;
        if (index.nearestSegment(probe.x, probe.y, START_CLEARANCE_M, (segment) => otherStreet(segment) && segment.owner !== parent)) return null;
    }
    const points = [start.x, start.y];
    let x = start.x;
    let y = start.y;
    let direction = heading;
    let length = 0;
    let joined = false;
    while (length < maxLength) {
        direction += random.range(-CURL[level], CURL[level]) + (main ? (heading - direction) * MAIN_PULL : 0);
        const nx = x + Math.cos(direction) * step;
        const ny = y + Math.sin(direction) * step;
        if (!insideMap(site, nx, ny)) {
            if (main) points.push(...clampToMap(site, nx, ny));
            break;
        }
        if (!main && Math.hypot(nx - center.x, ny - center.y) > limitRadius) break;
        if (site.water.some((ring) => pointInPolygon(nx, ny, ring))) break;
        if (!main && index.nearestSegment(nx, ny, half + 3, (segment) => segment.kind === SEGMENT_KIND.RIVER)) break;
        if (!main) {
            const hit = index.nearestSegment(nx, ny, JOIN_M, (segment) => otherStreet(segment) && !(segment.owner === parent && length < 2 * step));
            if (hit) {
                points.push(...closestPoint(nx, ny, hit.segment));
                joined = true;
                break;
            }
            const plaza = site.plazas.find((entry) => Math.hypot(nx - entry.x, ny - entry.y) < entry.radius);
            if (plaza) {
                points.push(nx, ny);
                joined = true;
                break;
            }
        }
        points.push(nx, ny);
        x = nx;
        y = ny;
        length += step;
    }
    if (points.length < 4 || (!main && !joined && length < MIN_STREET_M)) return null;
    const street = { id: owner, points, half, level, angle: heading };
    site.streets.push(street);
    index.addLine(points, half, SEGMENT_KIND.ROAD, owner);
    const color = ROAD_COLOR[site.choices.mapType] ?? ROAD_COLOR.VILLAGE;
    addTerrain(site, TERRAIN_PART[level], pathElement(site, points, { color, widthM: half * 2, dash: false, role: 'ROAD' }, 0.6));
    return street;
}

function closestPoint(px, py, { ax, ay, bx, by }) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    return [ax + t * dx, ay + t * dy];
}
