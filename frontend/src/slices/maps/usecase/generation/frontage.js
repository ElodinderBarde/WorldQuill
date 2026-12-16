// Buildings along the streets. Every street side is a "lane" with a cursor; the next building goes to the lane whose
// free place is nearest to the center, so the settlement grows from the inside out. Zones by distance to the center:
// core (row houses, touching, close to the street), middle (town and detached houses with small gaps) and outskirts
// (detached houses and farms with gardens). Stamps of a house series turn their bottom edge to the street.
// Three phases: street fronts of the inner zones, then the inner yards of the blocks (infill toward the nearest
// street), then the street fronts of the outskirts with the rest.

import { ROLE } from './assetRoles.js';
import { lineLengths, pointAlong } from './geometry.js';
import { planPurposes } from './purposePlan.js';
import { NO_SETTLEMENT_RULES, shopNamesByFlag } from './settlementRules.js';
import { STREET_LEVEL } from './streetNetwork.js';
import { SEGMENT_KIND, sizeWithAspect, stampSize, tryStamp } from './site.js';

export const ZONE = Object.freeze({ CORE: 'CORE', MIDDLE: 'MIDDLE', OUTER: 'OUTER' });

/** Gaps between houses and to the street (meters, before the density factor), turn jitter (radians), role weights. */
const ZONE_RULES = {
    CORE: { gap: [-0.05, 0.3], setback: [0.2, 0.6], jitter: 0, roles: [[ROLE.ROW_HOUSE, 0.65], [ROLE.TOWN_HOUSE, 0.35]], share: 0.55 },
    MIDDLE: { gap: [0.8, 2.6], setback: [0.5, 2], jitter: 0.04, roles: [[ROLE.HOUSE, 0.6], [ROLE.TOWN_HOUSE, 0.25], [ROLE.ROW_HOUSE, 0.15]], share: 0.45 },
    OUTER: { gap: [2.5, 8], setback: [1, 4], jitter: 0.12, roles: [[ROLE.HOUSE, 0.85], [ROLE.FARM, 0.15]], share: 0.4 },
};
const VILLAGE_MIDDLE = { gap: [1.5, 4.5], setback: [0.8, 3], jitter: 0.08, roles: [[ROLE.HOUSE, 0.8], [ROLE.TOWN_HOUSE, 0.1], [ROLE.FARM, 0.1]], share: 0.45 };
const MIDDLE_LIMIT = 0.82;
const VILLAGE_MIDDLE_LIMIT = 0.5;
/** Lanes end this far out (share of the settlement radius). */
const LANE_REACH = 1.6;
/** Back rows exist up to this share of the radius. */
const BACK_ROW_REACH = 0.8;
const WALK_STEP_M = 1.5;
/**
 * Size of a purpose building: random share of the size range of its stamp, so the core does not repeat itself. The
 * lower half of the range: with up to 0.75 the purpose buildings of the core were too large (user feedback 2026-12).
 */
const PURPOSE_SHARE = [0.05, 0.4];
/** A lane starts up to this far after the start of its street, so the first buildings do not line up on every street. */
const LANE_START_JITTER_M = 6;
/** Second row behind the first one in the core of a city, this far back. */
const BACK_ROW_M = 11;
const BACK_ROW_DELAY = 0.2;
const RUIN_TILT = 0.45;
const RUIN_GAP_CHANCE = 0.3;
const FLIP_CHANCE = 0.5;
/** Buildings keep this distance to every road, river and wall edge. */
const ROAD_CLEARANCE_M = 0.3;
/** Infill: grid of candidate places in the inner blocks (meters), reach (share of the radius), share of the houses. */
const INFILL_GRID_M = 3;
const INFILL_REACH = { CITY: 0.72, RUIN: 0.45, VILLAGE: 0 };
const INFILL_SHARE = 0.4;
const INFILL_STREET_M = 26;
const INFILL_GAP_M = 0.4;
const REST_REACH = 1.5;

/** Purpose buildings first (nearest to the center), then dwellings. Returns the report parts houses and purposes. */
export function placeBuildings(site) {
    const { choices, catalog, random } = site;
    const ruin = choices.mapType === 'RUIN';
    // A ruin has no shops: the settlement rules do not apply to it.
    const rules = ruin ? NO_SETTLEMENT_RULES : (choices.settlementRules ?? NO_SETTLEMENT_RULES);
    const plan = planPurposes({
        mapType: choices.mapType, count: ruin ? 0 : choices.purposeBuildings, hasPurpose: (flag) => catalog.hasPurpose(flag), random,
        required: rules.required.map((shop) => shop.flag), forbidden: rules.forbidden,
    });
    const shopNames = shopNamesByFlag(rules.required);
    const lanes = createLanes(site);
    const placedFlags = [];
    const namedShops = [];
    let placedHouses = 0;
    plan.built.forEach((flag) => {
        const asset = catalog.purpose(flag, random);
        const shopName = shopNames.get(flag)?.[0] ?? null;
        const fields = shopName ? { shopName } : undefined;
        if (!asset || !placeOnLanes(site, lanes, () => asset, { purpose: true, fields })) return;
        // The flag of the stamp, not of the wish: through an alias an older flag may serve the purpose.
        placedFlags.push(asset.buildingFlag ?? flag);
        if (shopName) {
            shopNames.get(flag).shift();
            namedShops.push(shopName);
        }
    });
    const pick = (zone) => (ruin && catalog.hasPurpose('ruine') && random.chance(0.5) ? catalog.purpose('ruine', random) : houseAsset(site, zone));
    const innerLimit = site.radius * (choices.mapType === 'VILLAGE' ? VILLAGE_MIDDLE_LIMIT : MIDDLE_LIMIT);
    while (placedHouses < choices.houses && placeOnLanes(site, lanes, pick, { purpose: false, limit: innerLimit })) ++placedHouses;
    const innerReach = site.radius * (INFILL_REACH[choices.mapType] ?? 0);
    placedHouses += infill(site, Math.min(choices.houses - placedHouses, Math.round(choices.houses * INFILL_SHARE)), pick, innerReach);
    while (placedHouses < choices.houses && placeOnLanes(site, lanes, pick, { purpose: false, limit: Infinity })) ++placedHouses;
    // Short streets for many houses (dense choice, small map): the rest goes into the yards of the whole settlement.
    placedHouses += infill(site, choices.houses - placedHouses, pick, site.radius * REST_REACH);
    return {
        houses: { wanted: choices.houses, placed: placedHouses },
        purposes: { wanted: plan.wished.length, placed: placedFlags, missing: plan.missing },
        rules: {
            applied: rules.appliedRules,
            required: rules.required.length,
            forbidden: rules.forbidden,
            namedShops,
            unplacedNames: [...shopNames.values()].flat(),
            notes: rules.notes,
        },
    };
}

function houseAsset(site, zone) {
    const rules = zoneRules(site, zone);
    let roll = site.random.next();
    const entry = rules.roles.find(([, weight]) => {
        roll -= weight;
        return roll < 0;
    }) ?? rules.roles[0];
    return site.catalog.role(entry[0], site.random) ?? site.catalog.role(ROLE.HOUSE, site.random);
}

export function zoneOf(site, distance) {
    const share = distance / site.radius;
    const { mapType, rules } = site.choices;
    if (share < rules.coreShare) return ZONE.CORE;
    if (share < (mapType === 'VILLAGE' ? VILLAGE_MIDDLE_LIMIT : MIDDLE_LIMIT)) return ZONE.MIDDLE;
    return ZONE.OUTER;
}

function zoneRules(site, zone) {
    return site.choices.mapType === 'VILLAGE' && zone === ZONE.MIDDLE ? VILLAGE_MIDDLE : ZONE_RULES[zone];
}

/** One lane per street side; main roads and streets of a city core get a back row. */
function createLanes(site) {
    const backRows = site.choices.rules.coreShare > 0 && site.choices.mapType === 'CITY';
    return site.streets.flatMap((street) => {
        const lengths = lineLengths(street.points);
        const rows = backRows && street.level !== STREET_LEVEL.LANE ? [0, 1] : [0];
        return [1, -1].flatMap((side) => rows.map((row) => {
            const start = (street.level === STREET_LEVEL.MAIN ? 0 : street.half + 1) + site.random.range(0, LANE_START_JITTER_M);
            const lane = { street, lengths, side, row, cursor: start, closed: false, rank: 0 };
            rank(site, lane);
            return lane;
        }));
    });
}

/** Distance of the next free place to the center; back rows wait until the front rows have grown. */
function rank(site, lane) {
    const spot = pointAlong(lane.street.points, lane.lengths, lane.cursor);
    if (!spot) {
        lane.closed = true;
        return;
    }
    const distance = Math.hypot(spot.x - site.center.x, spot.y - site.center.y);
    lane.distance = distance;
    lane.rank = distance + lane.row * site.radius * BACK_ROW_DELAY;
    const limit = site.radius * (lane.row > 0 ? BACK_ROW_REACH : LANE_REACH);
    if (distance > limit) lane.closed = true;
}

function advance(site, lane, meters) {
    lane.cursor += meters;
    rank(site, lane);
}

/** Places one building on the best lane; false when every lane is full. */
/** fields: extra fields of the stamp (shopName of a settlement rule). */
function placeOnLanes(site, lanes, pickAsset, { purpose, limit = Infinity, fields }) {
    const { random, choices } = site;
    const factor = choices.densityFactor ?? 1;
    for (;;) {
        let lane = null;
        lanes.forEach((candidate) => {
            if (!candidate.closed && candidate.distance <= limit && (!lane || candidate.rank < lane.rank)) lane = candidate;
        });
        if (!lane) return false;
        const zone = zoneOf(site, lane.distance);
        const rules = zoneRules(site, zone);
        const asset = pickAsset(zone);
        if (!asset) return false;
        // A shallow block: the same stamp in its smallest size often still fits.
        const sizes = [stampSize(site, asset, purpose ? random.range(...PURPOSE_SHARE) : rules.share), sizeWithAspect(site, asset, asset.sizeMinMeters)];
        const gap = rules.gap[0] <= 0 ? rules.gap[0] : rules.gap[0] * factor;
        const flipX = random.chance(FLIP_CHANCE);
        const placed = sizes.find((size) => {
            const box = frontBox(site, lane, size, rules, factor);
            if (!box || !tryStamp(site, asset, box, { gap, roadGap: ROAD_CLEARANCE_M, flipX, fields })) return false;
            site.buildings.push(box);
            return true;
        });
        if (placed) {
            const spacing = rules.gap[0] <= 0 ? random.range(0, rules.gap[1]) : random.range(...rules.gap) * factor;
            const ruinGap = choices.mapType === 'RUIN' && random.chance(RUIN_GAP_CHANCE) ? placed.w : 0;
            advance(site, lane, placed.w + spacing + ruinGap);
            return true;
        }
        if (!pointAlong(lane.street.points, lane.lengths, lane.cursor + sizes[1].w / 2)) lane.closed = true;
        else advance(site, lane, WALK_STEP_M);
    }
}

/** Rectangle of a building at the lane cursor; its bottom edge faces the street. Null beyond the street end. */
function frontBox(site, lane, size, rules, factor) {
    const { random } = site;
    const middle = pointAlong(lane.street.points, lane.lengths, lane.cursor + size.w / 2);
    if (!middle) return null;
    const setback = Math.max(ROAD_CLEARANCE_M + 0.1, random.range(...rules.setback) * factor);
    const offset = lane.street.half + setback + lane.row * BACK_ROW_M + size.h / 2;
    const normal = { x: -Math.sin(middle.angle), y: Math.cos(middle.angle) };
    // On the left side (+1) the picture turns by half a circle, so its bottom edge looks at the street.
    const tilt = site.choices.mapType === 'RUIN' ? random.range(-RUIN_TILT, RUIN_TILT) : random.range(-rules.jitter, rules.jitter);
    return {
        x: middle.x + normal.x * offset * lane.side,
        y: middle.y + normal.y * offset * lane.side,
        w: size.w,
        h: size.h,
        angle: middle.angle + (lane.side > 0 ? Math.PI : 0) + tilt,
    };
}

/** Houses in the inner yards of the blocks, turned to the nearest street. Returns the number of placed houses. */
function infill(site, count, pickAsset, reach) {
    if (count <= 0 || reach <= 0) return 0;
    const { random, center } = site;
    const spots = [];
    for (let x = center.x - reach; x <= center.x + reach; x += INFILL_GRID_M) {
        for (let y = center.y - reach; y <= center.y + reach; y += INFILL_GRID_M) {
            if (Math.hypot(x - center.x, y - center.y) <= reach) spots.push({ x, y });
        }
    }
    // Random order (Fisher-Yates with the seeded source): the yards fill evenly, not row by row.
    for (let i = spots.length - 1; i > 0; --i) {
        const j = Math.floor(random.next() * (i + 1));
        [spots[i], spots[j]] = [spots[j], spots[i]];
    }
    let placed = 0;
    for (const spot of spots) {
        if (placed >= count) break;
        const street = site.index.nearestSegment(spot.x, spot.y, INFILL_STREET_M, (segment) => segment.kind === SEGMENT_KIND.ROAD);
        if (!street) continue;
        const { ax, ay, bx, by } = street.segment;
        const along = Math.atan2(by - ay, bx - ax);
        const side = Math.sign(-Math.sin(along) * (spot.x - ax) + Math.cos(along) * (spot.y - ay)) || 1;
        const zone = zoneOf(site, Math.hypot(spot.x - center.x, spot.y - center.y));
        const asset = pickAsset(zone);
        if (!asset) return placed;
        const size = sizeWithAspect(site, asset, asset.sizeMinMeters);
        const box = { x: spot.x, y: spot.y, ...size, angle: along + (side > 0 ? Math.PI : 0) + random.range(-0.03, 0.03) };
        if (tryStamp(site, asset, box, { gap: INFILL_GAP_M, roadGap: ROAD_CLEARANCE_M, flipX: random.chance(FLIP_CHANCE) })) {
            site.buildings.push(box);
            ++placed;
        }
    }
    return placed;
}
