// Generates a settlement once (decision A: afterwards the user changes it by hand). Pure: map size, resolved choices,
// stamp catalog and random source in, map elements out. Order: water, center and main plaza, river (around the
// plaza), streets, wall, buildings along the streets, ground of the built-up area, fields, forest, trees. Meters,
// radians inside.

import { ROLE } from './assetRoles.js';
import { clipRay, crossingSine, lineCrossings } from './geometry.js';
import { placeBuildings } from './frontage.js';
import { addFields, addForests, addGround, addRocks, addRubble, addTrees, addWall, planWall } from './landscape.js';
import {
    SEGMENT_KIND, addTerrain, areaElement, createSite, forceStamp, pathElement, plazaRadiusToward, preset, riverNear, streetsOf, terrainOf,
} from './site.js';
import { STREET_LEVEL, buildStreets, shapeOf } from './streetNetwork.js';
import { RIVER_COURSE, TERRAIN_FEATURE } from './settlementOptions.js';
import { settlementRoadTexture } from '../patterns/roadTextures.js';

const SEGMENT_M = 25;
const CENTER_JITTER = 0.08;
const RIVER_COLOR = '#2f6fa3';
const RIVER_BANK_M = 1.5;
const RIVER_WIDTH_M = { CITY: [7, 11], OTHER: [4, 7] };
/** The river axis turns this much (radians) away from the map axes. */
const RIVER_TILT = 0.3;
/** River past the town: distance of its axis from the center, share of the shorter map side. */
const EDGE_RIVER_SHARE = [0.15, 0.28];
/** River through the town: it passes the main plaza at most this share of the settlement radius beyond the quay. */
const THROUGH_RIVER_SPREAD = 0.15;
/** Free bank between the main plaza and the river. */
const PLAZA_QUAY_M = 3;
/** Beyond the plaza the river meanders fully after this distance; beside the plaza it runs straight. */
const MEANDER_CALM_M = 40;
/** A flat crossing needs a longer bridge; the bridge is at most 1 / MIN_BRIDGE_SINE times longer. */
const MIN_BRIDGE_SINE = 0.5;
const MIN_RADIUS_M = 25;
/** The built-up area stays inside this share of the shorter map side (radius). */
const MAX_RADIUS_SHARE = 0.46;
const PURPOSE_PLOT_FACTOR = 2.5;
const SMALL_PLAZAS = { CITY: [1, 2], VILLAGE: [0, 0], RUIN: [0, 1] };
const PLAZA_CORNERS = 20;
const PLAZA_NOISE = 0.1;
/** Shape of the main plaza: superellipse exponent (2: round or oval, 4: rounded square) and stretch of its long axis. */
const PLAZA_EXPONENTS = [2, 2, 4];
const PLAZA_STRETCH = [1, 1.35];
/** The main plaza lies up to this share of its radius beside the center of the settlement. */
const PLAZA_OFFSET_SHARE = 0.35;
const WELL_SIZE_SHARE = 0.25;
const WELL_OFFSET_SHARE = 0.4;
const BENCHES = [1, 4];
const BENCH_LONGER_M = 2;
const BENCH_RIM_SHARE = 0.75;
const BENCH_WELL_GAP_M = 1.5;
const BENCHES_AT_WELL_CHANCE = 0.5;
const BENCH_JITTER = 0.3;

/**
 * Result: { terrain, streets, objects, report }. terrain: ground, fields, forest, water, river and wall (layer
 * "Gelände"); streets: streets and plazas (layer "Strassen"); objects: stamps. report: what was wished and what was placed, so the UI can tell the user about gaps.
 */
export function generateSettlement({ widthM, heightM, choices, catalog, aspectOf, random, newId }) {
    const site = createSite({ widthM, heightM, choices, catalog, aspectOf, random, newId });
    const has = (feature) => choices.terrain.includes(feature);
    if (has(TERRAIN_FEATURE.COAST)) addCoast(site);
    site.center = settlementCenter(site);
    site.radius = settlementRadius(site);
    if (choices.rules.plazaRadiusM) addMainPlaza(site);
    if (has(TERRAIN_FEATURE.RIVER)) addRiver(site);
    if (choices.walled) planWall(site);
    buildStreets(site);
    addRoadTextures(site);
    addBridges(site);
    addSmallPlazas(site);
    if (choices.walled) addWall(site);
    if (has(TERRAIN_FEATURE.COAST)) addHarbour(site);
    const buildings = placeBuildings(site);
    addGround(site);
    if (has(TERRAIN_FEATURE.FOREST)) addForests(site);
    if (has(TERRAIN_FEATURE.FIELDS) || choices.mapType === 'VILLAGE') addFields(site);
    if (has(TERRAIN_FEATURE.ROCKS)) addRocks(site);
    if (choices.mapType === 'RUIN') addRubble(site);
    addTrees(site);
    return {
        terrain: terrainOf(site),
        streets: streetsOf(site),
        objects: site.objects,
        report: {
            mapType: choices.mapType, population: choices.population, terrain: choices.terrain, shape: choices.shape,
            gates: choices.gates, ringRoad: Boolean(site.ringRoad), ...buildings,
        },
    };
}

/** Terrain part of each street level (see streetNetwork.js). */
const STREET_PARTS = { [STREET_LEVEL.MAIN]: 'roads', [STREET_LEVEL.STREET]: 'streets', [STREET_LEVEL.LANE]: 'lanes' };

/** Surface of every generated street, by map type and street level (main road, street, lane). */
function addRoadTextures(site) {
    Object.entries(STREET_PARTS).forEach(([level, part]) => {
        const texture = settlementRoadTexture(site.choices.mapType, level);
        if (!texture) return;
        site.terrainParts[part].forEach((path) => {
            path.style = { ...path.style, texture };
        });
    });
}

/** Radius of the built-up area from the number of houses and their plot size, limited by the map. */
function settlementRadius(site) {
    const { rules, houses, purposeBuildings, densityFactor = 1 } = site.choices;
    const area = (houses + purposeBuildings * PURPOSE_PLOT_FACTOR) * rules.plotM2 * densityFactor;
    return Math.max(MIN_RADIUS_M, Math.min(Math.sqrt(area / Math.PI), Math.min(site.widthM, site.heightM) * MAX_RADIUS_SHARE));
}

// Water

function addCoast(site) {
    const { widthM, heightM, random } = site;
    const edge = random.pick(['TOP', 'BOTTOM', 'LEFT', 'RIGHT']);
    const horizontal = edge === 'TOP' || edge === 'BOTTOM';
    const length = horizontal ? widthM : heightM;
    const depth = (horizontal ? heightM : widthM) * random.range(0.12, 0.2);
    const count = Math.max(4, Math.ceil(length / SEGMENT_M));
    const shore = Array.from({ length: count + 1 }, (_, i) => [(length * i) / count, depth * random.range(0.75, 1.25)]);
    const toMap = ([along, inward]) => {
        if (edge === 'TOP') return [along, inward];
        if (edge === 'BOTTOM') return [along, heightM - inward];
        if (edge === 'LEFT') return [inward, along];
        return [widthM - inward, along];
    };
    const ring = [...shore.map(toMap), toMap([length, 0]), toMap([0, 0])].flat();
    site.water.push(ring);
    site.coast = { edge, shore: shore.map(toMap).flat() };
    addTerrain(site, 'water', areaElement(site, ring, preset('water'), 0.6));
}

/** Middle of the land: the map center, moved away from the coast, with a little jitter. */
function settlementCenter(site) {
    const { widthM, heightM, random } = site;
    let x = widthM / 2;
    let y = heightM / 2;
    const shift = 0.1;
    const edge = site.coast?.edge;
    if (edge === 'TOP') y += heightM * shift;
    if (edge === 'BOTTOM') y -= heightM * shift;
    if (edge === 'LEFT') x += widthM * shift;
    if (edge === 'RIGHT') x -= widthM * shift;
    return { x: x + widthM * random.range(-CENTER_JITTER, CENTER_JITTER), y: y + heightM * random.range(-CENTER_JITTER, CENTER_JITTER) };
}

/**
 * River across the map. Past the town (EDGE) its axis keeps a distance from the center; through the town (THROUGH)
 * it passes just beside the main plaza. In both cases it keeps the main plaza dry: beside the plaza it does not
 * meander, and its axis stays a quay away from the plaza edge.
 */
function addRiver(site) {
    const { widthM, heightM, random } = site;
    const edge = site.coast?.edge;
    const vertical = edge ? edge === 'TOP' || edge === 'BOTTOM' : random.chance(0.5);
    const widthRiver = random.range(...(RIVER_WIDTH_M[site.choices.mapType] ?? RIVER_WIDTH_M.OTHER));
    const half = widthRiver / 2;
    const angle = (vertical ? Math.PI / 2 : 0) + random.range(-RIVER_TILT, RIVER_TILT);
    const plaza = site.mainPlaza;
    const anchor = plaza ?? site.center;
    const keep = plaza ? plaza.outer + half + RIVER_BANK_M + PLAZA_QUAY_M : 0;
    const distance = site.choices.riverCourse === RIVER_COURSE.THROUGH
        ? keep + site.radius * random.range(0, THROUGH_RIVER_SPREAD)
        : Math.max(keep, Math.min(widthM, heightM) * random.range(...EDGE_RIVER_SHARE));
    const offset = distance * (random.chance(0.5) ? 1 : -1);
    const through = { x: anchor.x - Math.sin(angle) * offset, y: anchor.y + Math.cos(angle) * offset };
    const ends = clipRay(through, Math.cos(angle), Math.sin(angle), widthM, heightM);
    if (!ends) return;
    const calm = (x, y) => {
        const along = Math.abs((x - anchor.x) * Math.cos(angle) + (y - anchor.y) * Math.sin(angle));
        return keep === 0 ? 1 : Math.min(1, Math.max(0, (along - keep) / MEANDER_CALM_M));
    };
    const line = meanderLine(site, ends[0], ends[1], calm);
    const river = { points: line, half };
    site.rivers.push(river);
    site.index.addLine(line, river.half + RIVER_BANK_M, SEGMENT_KIND.RIVER, 'river');
    addTerrain(site, 'river', pathElement(site, line, { color: RIVER_COLOR, widthM: widthRiver, dash: false, role: 'RIVER' }, 0.85));
}

/**
 * Line with soft bends: the sideways offset drifts instead of jumping. calm(x, y): share of the offset at a point of
 * the straight line (0: no bend there).
 */
function meanderLine(site, from, to, calm) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const count = Math.max(2, Math.ceil(length / SEGMENT_M));
    const normal = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
    const points = [];
    let offset = 0;
    let drift = 0;
    for (let i = 0; i <= count; ++i) {
        const t = i / count;
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;
        const share = calm(x, y);
        points.push(x + normal.x * offset * share, y + normal.y * offset * share);
        drift = drift * 0.7 + site.random.range(-1, 1) * 4;
        offset = Math.max(-SEGMENT_M * 1.5, Math.min(SEGMENT_M * 1.5, offset + drift));
    }
    return points;
}

// Plazas, bridges, harbour

/** Main plaza near the center: its size, shape, place and furniture come from the seed. */
function addMainPlaza(site) {
    const { random, center } = site;
    const radius = random.range(...site.choices.rules.plazaRadiusM);
    const direction = random.range(0, 2 * Math.PI);
    const shift = radius * random.range(0, PLAZA_OFFSET_SHARE);
    site.mainPlaza = addPlaza(site, { x: center.x + Math.cos(direction) * shift, y: center.y + Math.sin(direction) * shift }, radius, true);
}

/** Adds a plaza ({ x, y, radius, outer, radii }, see plazaRadiusToward) with its ground and furniture. */
function addPlaza(site, at, radius, main) {
    const radii = plazaRadii(site.random, radius, main);
    const ring = radii.flatMap((r, i) => {
        const angle = (2 * Math.PI * i) / PLAZA_CORNERS;
        return [at.x + Math.cos(angle) * r, at.y + Math.sin(angle) * r];
    });
    const plaza = { x: at.x, y: at.y, radius, outer: Math.max(...radii), radii };
    site.plazas.push(plaza);
    const ground = site.choices.mapType === 'CITY' ? (main ? 'flagstones' : 'cobblestone') : 'dirt';
    addTerrain(site, 'plazas', areaElement(site, ring, preset(ground), 0.6));
    addPlazaFurniture(site, plaza, main);
    return plaza;
}

/** Corner radii of a plaza: small plazas are round; the main plaza is round, oval or a rounded square, turned. */
function plazaRadii(random, radius, main) {
    const exponent = main ? random.pick(PLAZA_EXPONENTS) : 2;
    const stretch = main ? random.range(...PLAZA_STRETCH) : 1;
    const turn = random.range(0, Math.PI);
    return Array.from({ length: PLAZA_CORNERS }, (_, i) => {
        const angle = (2 * Math.PI * i) / PLAZA_CORNERS - turn;
        const shape = (Math.abs(Math.cos(angle)) / stretch) ** exponent + (Math.abs(Math.sin(angle)) * stretch) ** exponent;
        return (radius / shape ** (1 / exponent)) * random.range(1 - PLAZA_NOISE, 1 + PLAZA_NOISE);
    });
}

const pointInPlaza = (plaza, angle, share) => {
    const reach = plazaRadiusToward(plaza, angle) * share;
    return { x: plaza.x + Math.cos(angle) * reach, y: plaza.y + Math.sin(angle) * reach };
};

/** Well (on the main plaza a little off the middle) and benches: around the well or along the edge of the plaza. */
function addPlazaFurniture(site, plaza, main) {
    const { random, catalog } = site;
    const wellAt = main ? pointInPlaza(plaza, random.range(0, 2 * Math.PI), random.range(0, WELL_OFFSET_SHARE)) : plaza;
    const well = catalog.role(ROLE.WELL, random);
    const wellStamp = well ? forceStamp(site, well, wellAt.x, wellAt.y, plaza.radius * WELL_SIZE_SHARE, random.range(0, Math.PI)) : null;
    if (!main) return;
    const bench = catalog.role(ROLE.BENCH, random);
    if (!bench) return;
    const count = random.int(...BENCHES);
    const atWell = wellStamp && random.chance(BENCHES_AT_WELL_CHANCE);
    const wellRing = wellStamp ? Math.max(wellStamp.w, wellStamp.h) / 2 + BENCH_WELL_GAP_M : 0;
    const start = random.range(0, 2 * Math.PI);
    for (let i = 0; i < count; ++i) {
        const angle = start + (2 * Math.PI * i) / count + random.range(-BENCH_JITTER, BENCH_JITTER);
        const spot = atWell
            ? { x: wellAt.x + Math.cos(angle) * wellRing, y: wellAt.y + Math.sin(angle) * wellRing }
            : pointInPlaza(plaza, angle, BENCH_RIM_SHARE);
        forceStamp(site, bench, spot.x, spot.y, BENCH_LONGER_M, angle + Math.PI / 2);
    }
}

/** Small plazas at the ends of streets in the middle zone (where a street meets another one), never at a river. */
function addSmallPlazas(site) {
    const { random } = site;
    // A city gets plazas in its quarters according to its shape.
    const extra = site.choices.mapType === 'CITY' ? random.int(...shapeOf(site).extraPlazas) : 0;
    const count = random.int(...SMALL_PLAZAS[site.choices.mapType]) + extra;
    const streets = site.streets.filter((street) => street.level === STREET_LEVEL.STREET);
    for (let placed = 0, attempt = 0; placed < count && attempt < 20 && streets.length > 0; ++attempt) {
        const street = random.pick(streets);
        const end = { x: street.points[street.points.length - 2], y: street.points[street.points.length - 1] };
        const distance = Math.hypot(end.x - site.center.x, end.y - site.center.y);
        const radius = random.range(6, 10);
        if (distance < site.radius * 0.3 || distance > site.radius * 0.8) continue;
        if (site.plazas.some((plaza) => Math.hypot(plaza.x - end.x, plaza.y - end.y) < plaza.outer + radius + 20)) continue;
        if (riverNear(site, end.x, end.y, radius * (1 + PLAZA_NOISE) + PLAZA_QUAY_M)) continue;
        addPlaza(site, end, radius, false);
        ++placed;
    }
}

/** Bridges where a main road or a street crosses a river (lanes stop at the bank). A flat crossing gets a longer bridge. */
function addBridges(site) {
    const roads = site.streets.filter((street) => street.level === STREET_LEVEL.MAIN || street.level === STREET_LEVEL.STREET);
    site.rivers.forEach((river) => roads.forEach((road) => {
        lineCrossings(road.points, river.points).forEach((crossing) => {
            const bridge = site.catalog.role(ROLE.BRIDGE, site.random);
            const span = (river.half * 2) / Math.max(crossingSine(crossing.angle, crossing.crossedAngle), MIN_BRIDGE_SINE) + road.half * 4;
            if (bridge) forceStamp(site, bridge, crossing.x, crossing.y, span, crossing.angle);
        });
    }));
}

function addHarbour(site) {
    const harbour = site.catalog.role(ROLE.HARBOUR, site.random);
    if (!harbour || !site.coast) return;
    const shore = site.coast.shore;
    let best = 0;
    for (let i = 0; i < shore.length; i += 2) {
        const distance = Math.hypot(shore[i] - site.center.x, shore[i + 1] - site.center.y);
        if (distance < Math.hypot(shore[best] - site.center.x, shore[best + 1] - site.center.y)) best = i;
    }
    const along = site.coast.edge === 'TOP' || site.coast.edge === 'BOTTOM' ? 0 : Math.PI / 2;
    const size = Math.min(harbour.sizeMaxMeters, Math.max(harbour.sizeMinMeters, Math.min(site.widthM, site.heightM) * 0.3));
    forceStamp(site, harbour, shore[best], shore[best + 1], size, along);
}
