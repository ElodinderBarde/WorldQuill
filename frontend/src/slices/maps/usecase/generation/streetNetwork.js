// Street network of a settlement: main roads from the main plaza to the map edges, streets that branch off them and
// end on another street (that closes blocks), and in a city short lanes in the core. Every street grows step by step
// with a slowly turning heading, so it curves a little and never zigzags. Main roads and some streets cross a river
// (bridges, see settlementGenerator.js); lanes stop at the bank.

import { crossingSine, lineCrossings, pointAlong, lineLengths, pointInPolygon } from './geometry.js';
import { SETTLEMENT_SHAPE, SHAPE_RULES } from './settlementOptions.js';
import {
    SEGMENT_KIND, addTerrain, blobRing, clampToMap, inPlaza, inWater, insideMap, pathElement, plazaRadiusToward, riverNear,
} from './site.js';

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
/** Turn of the main road directions: share of the even spread (more roads) or radians (one road through the town). */
const MAIN_ANGLE_JITTER = 0.2;
const THROUGH_ROAD_JITTER = 0.35;
/** A main road bends at most this much per meter (radians), so it arcs gently instead of running dead straight. */
const MAX_MAIN_BEND = 0.0025;
/** Main roads start inside the main plaza (share of its radius toward the road), a little to the side. */
const MAIN_START_SHARE = 0.5;
const MAIN_START_SIDE = 0.25;
/** Ring road: share of the radius, corners and noise of its ring. */
const RING_ROAD_SHARE = 0.42;
const RING_ROAD_CORNERS = 24;
const RING_ROAD_NOISE = 0.06;
/** Free space between the bank of a river and a street that does not cross it. */
const RIVER_STREET_GAP_M = 1;
/** Streets cross a river only about at a right angle (sine of the smallest angle) and not every street does. */
const MIN_BRIDGE_SINE = Math.sin(Math.PI / 3);
const STREET_BRIDGE_CHANCE = 0.6;
/** A crossing that takes more steps than this runs along the river: the street gives up there. */
const MAX_CROSSING_STEPS = 6;
const ROAD_COLOR = { VILLAGE: '#a89276', CITY: '#8d8578', RUIN: '#9a8a70' };
const TERRAIN_PART = { MAIN: 'roads', STREET: 'streets', LANE: 'lanes' };

/** Street rules of the shape of the settlement (see settlementOptions.js); round without a shape. */
export const shapeOf = (site) => SHAPE_RULES[site.choices.shape ?? SETTLEMENT_SHAPE.ROUND];

/**
 * Builds all streets into site.streets ({ id, points, half, level, angle }) and their paths into the terrain.
 * With a wall (site.wallRing) every main road leaves through a gate; the other streets end at the wall.
 */
export function buildStreets(site) {
    const { random, choices } = site;
    const { rules } = choices;
    const shape = shapeOf(site);
    const count = choices.gates > 0 ? choices.gates : random.int(...(shape.mainRoads ?? rules.mainRoads));
    const base = mainDirection(site);
    const mains = [];
    for (let i = 0; i < count; ++i) {
        // Two roads: one road through the settlement, a little bent. More roads: spread around, with jitter.
        const spread = count === 2 ? Math.PI : (2 * Math.PI) / count;
        const jitter = (count === 2 ? THROUGH_ROAD_JITTER : spread * MAIN_ANGLE_JITTER) * shape.mainJitter;
        const angle = base + i * spread + random.range(-jitter, jitter);
        const street = grow(site, {
            start: mainStart(site, angle), heading: angle, level: STREET_LEVEL.MAIN, owner: `m${i}`, maxLength: Infinity,
            bend: shape.straight ? 0 : random.range(-MAX_MAIN_BEND, MAX_MAIN_BEND),
        });
        if (street) mains.push(street);
    }
    const ring = choices.ringRoad ? addRingRoad(site) : null;
    const streets = branchFrom(site, ring ? [...mains, ring] : mains, {
        level: STREET_LEVEL.STREET, spacing: rules.streetSpacingM, chance: rules.branchChance,
        reach: site.radius * shape.reach, length: shape.branchLength, limit: Math.max(1.25, shape.reach + 0.15),
    });
    if (rules.lanes) {
        branchFrom(site, streets, {
            level: STREET_LEVEL.LANE, spacing: [rules.streetSpacingM[0] + 6, rules.streetSpacingM[1] + 10], chance: 0.55,
            reach: site.radius * 0.95, length: [0.15, 0.35], limit: 1.05,
        });
    }
    return mains;
}

/** Direction of the first main road: along the river for a long settlement, else random. */
function mainDirection(site) {
    const river = site.rivers?.[0];
    if (site.choices.shape !== SETTLEMENT_SHAPE.LINEAR || !river) return site.random.range(0, 2 * Math.PI);
    const { points } = river;
    return Math.atan2(points[points.length - 1] - points[1], points[points.length - 2] - points[0]);
}

/**
 * Ring road around the core at a share of the radius; none when it would touch water, a river or leave the map.
 * Side streets branch off it like off a main road.
 */
function addRingRoad(site) {
    const half = streetHalf(site, STREET_LEVEL.STREET);
    const ring = blobRing(site, site.center.x, site.center.y, site.radius * RING_ROAD_SHARE, RING_ROAD_CORNERS, RING_ROAD_NOISE);
    const corners = [];
    for (let i = 0; i < ring.length; i += 2) corners.push([ring[i], ring[i + 1]]);
    const blocked = corners.some(([x, y]) => !insideMap(site, x, y, half) || inWater(site, x, y) || riverNear(site, x, y, half + RIVER_STREET_GAP_M)
        || site.plazas.some((plaza) => inPlaza(plaza, x, y, half)));
    if (blocked) return null;
    const points = [...ring, ring[0], ring[1]];
    const street = { id: 'ring', points, half, level: STREET_LEVEL.STREET, angle: 0 };
    site.ringRoad = street;
    site.streets.push(street);
    site.index.addLine(points, half, SEGMENT_KIND.ROAD, street.id);
    const color = ROAD_COLOR[site.choices.mapType] ?? ROAD_COLOR.VILLAGE;
    addTerrain(site, TERRAIN_PART[STREET_LEVEL.STREET], pathElement(site, ring, { color, widthM: half * 2, dash: false, role: 'ROAD' }, 0.6, true));
    return street;
}

/** Start of a main road: inside the main plaza, so the roads do not all meet in one point; the center without plaza. */
function mainStart(site, angle) {
    const plaza = site.mainPlaza;
    if (!plaza) return site.center;
    const reach = plazaRadiusToward(plaza, angle) * MAIN_START_SHARE;
    const side = plaza.radius * site.random.range(-MAIN_START_SIDE, MAIN_START_SIDE);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return { x: plaza.x + cos * reach - sin * side, y: plaza.y + sin * reach + cos * side };
}

/** Streets of one level branching off the parent streets on both sides. */
function branchFrom(site, parents, { level, spacing, chance, reach, length, limit }) {
    const { random, center } = site;
    const created = [];
    const half = streetHalf(site, level);
    const turn = shapeOf(site).branchTurn;
    parents.forEach((parent) => {
        const lengths = lineLengths(parent.points);
        const startAt = parent.level === STREET_LEVEL.MAIN ? (site.mainPlaza?.outer ?? 0) + spacing[0] * 0.6 : spacing[0] * 0.5;
        for (let along = startAt; ; along += random.range(...spacing)) {
            const spot = pointAlong(parent.points, lengths, along);
            if (!spot || Math.hypot(spot.x - center.x, spot.y - center.y) > reach) break;
            // No street starts on a bridge.
            if (riverNear(site, spot.x, spot.y, half + RIVER_STREET_GAP_M)) continue;
            [1, -1].forEach((side) => {
                if (!random.chance(chance)) return;
                const heading = spot.angle + side * (Math.PI / 2 + random.range(-turn, turn));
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

const streetHalf = (site, level) =>
    Math.max(level === STREET_LEVEL.MAIN ? 0 : MIN_LANE_WIDTH_M, site.choices.rules.roadWidthM * WIDTH_SHARE[level]) / 2;

/** Grows one street; null when it stays too short. Adds it to the site, the index and the terrain. */
function grow(site, { start, heading, level, owner, parent = null, maxLength, limitRadius = Infinity, bend = 0 }) {
    const { random, center, index } = site;
    const half = streetHalf(site, level);
    const step = STEP_M[level];
    const curl = CURL[level] * shapeOf(site).curl;
    const main = level === STREET_LEVEL.MAIN;
    const otherStreet = (segment) => segment.kind === SEGMENT_KIND.ROAD && segment.owner !== owner;
    if (!main) {
        const probe = { x: start.x + Math.cos(heading) * START_PROBE_M, y: start.y + Math.sin(heading) * START_PROBE_M };
        if (!insideMap(site, probe.x, probe.y, 2)) return null;
        if (index.nearestSegment(probe.x, probe.y, START_CLEARANCE_M, (segment) => otherStreet(segment) && segment.owner !== parent)) return null;
    }
    const points = [start.x, start.y];
    // walk.crossing: { bank, steps } while the street is over a river (bank: point count on the near bank).
    const walk = { x: start.x, y: start.y, direction: heading, crossing: null, crossed: false };
    let length = 0;
    let joined = false;
    // A crossing that fails leaves no street end in the water.
    const giveUp = () => {
        if (walk.crossing) points.length = walk.crossing.bank;
    };
    // A street on a bridge goes on to the far bank, even beyond its planned length.
    while (length < maxLength || walk.crossing) {
        if (!walk.crossing) walk.direction += random.range(-curl, curl) + (main ? (heading + bend * length - walk.direction) * MAIN_PULL : 0);
        let next = stepFrom(walk, step);
        const river = main ? RIVER_STEP.GO : riverStep(site, walk, next, { level, half, bank: points.length });
        if (river === RIVER_STEP.STOP) {
            giveUp();
            break;
        }
        if (river === RIVER_STEP.TURN) next = stepFrom(walk, step);
        if (!insideMap(site, next.x, next.y)) {
            if (main) points.push(...clampToMap(site, next.x, next.y));
            giveUp();
            break;
        }
        if (site.water.some((ring) => pointInPolygon(next.x, next.y, ring))) {
            giveUp();
            break;
        }
        // Only main roads pass the wall (through their gates); every other street ends before it.
        if (!main && crossesWall(site, walk, next)) break;
        // The first point on the far bank is always set, so the bridge does not end in the water.
        if (!main && !walk.crossing && river !== RIVER_STEP.LANDED) {
            if (Math.hypot(next.x - center.x, next.y - center.y) > limitRadius) break;
            const hit = index.nearestSegment(next.x, next.y, JOIN_M, (segment) => otherStreet(segment) && !(segment.owner === parent && length < 2 * step));
            if (hit) {
                const end = closestPoint(next.x, next.y, hit.segment);
                // No junction on a bridge or behind the wall: the street ends before it.
                if (riverNear(site, end[0], end[1], half) || crossesWall(site, walk, { x: end[0], y: end[1] })) break;
                points.push(...end);
                joined = true;
                break;
            }
            if (site.plazas.some((plaza) => inPlaza(plaza, next.x, next.y))) {
                points.push(next.x, next.y);
                joined = true;
                break;
            }
        }
        points.push(next.x, next.y);
        walk.x = next.x;
        walk.y = next.y;
        length += step;
    }
    trimWetEnd(site, points, half);
    // Measured again: a failed crossing or a wet end has cut the points back.
    if (points.length < 4 || (!main && !joined && lineLengths(points).at(-1) < MIN_STREET_M)) return null;
    const street = { id: owner, points, half, level, angle: heading };
    site.streets.push(street);
    index.addLine(points, half, SEGMENT_KIND.ROAD, owner);
    const color = ROAD_COLOR[site.choices.mapType] ?? ROAD_COLOR.VILLAGE;
    addTerrain(site, TERRAIN_PART[level], pathElement(site, points, { color, widthM: half * 2, dash: false, role: 'ROAD' }, 0.6));
    return street;
}

/** True when the stretch from a to b touches the line of the planned wall (also twice, in and out again). */
const crossesWall = (site, a, b) => Boolean(site.wallRing)
    && lineCrossings([a.x, a.y, b.x, b.y], [...site.wallRing, site.wallRing[0], site.wallRing[1]]).length > 0;

const stepFrom = (walk, step) => ({ x: walk.x + Math.cos(walk.direction) * step, y: walk.y + Math.sin(walk.direction) * step });

/** A street that ends in a river (a main road at the map edge where the river leaves the map) ends at the bank. */
function trimWetEnd(site, points, half) {
    while (points.length > 4 && riverNear(site, points[points.length - 2], points[points.length - 1], half)) points.length -= 2;
}

const RIVER_STEP = Object.freeze({ GO: 'GO', STOP: 'STOP', TURN: 'TURN', LANDED: 'LANDED' });

/**
 * What a street does with the next point near a river. STOP: it ends at the bank (lanes, a flat angle, chance, or a
 * crossing that runs along the river). TURN: it starts to cross and turns at a right angle to the river (a short,
 * straight bridge). LANDED: the point lies on the far bank. GO: no river, or the street is on the bridge.
 */
function riverStep(site, walk, next, { level, half, bank }) {
    const river = riverNear(site, next.x, next.y, half + RIVER_STREET_GAP_M);
    if (walk.crossing) {
        if (!river) {
            walk.crossing = null;
            return RIVER_STEP.LANDED;
        }
        return ++walk.crossing.steps > MAX_CROSSING_STEPS ? RIVER_STEP.STOP : RIVER_STEP.GO;
    }
    if (!river) return RIVER_STEP.GO;
    if (level !== STREET_LEVEL.STREET || walk.crossed || !site.random.chance(STREET_BRIDGE_CHANCE)) return RIVER_STEP.STOP;
    const across = bridgeHeading(walk.direction, river.segment);
    if (across === null) return RIVER_STEP.STOP;
    walk.direction = across;
    walk.crossed = true;
    walk.crossing = { bank, steps: 0 };
    return RIVER_STEP.TURN;
}

/** Heading at a right angle across the river segment, toward the far bank; null when the street meets it too flat. */
function bridgeHeading(direction, { ax, ay, bx, by }) {
    const along = Math.atan2(by - ay, bx - ax);
    if (crossingSine(direction, along) < MIN_BRIDGE_SINE) return null;
    return along + Math.sign(Math.sin(direction - along)) * (Math.PI / 2);
}

function closestPoint(px, py, { ax, ay, bx, by }) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    return [ax + t * dx, ay + t * dy];
}
