// Generates a settlement once (decision A: afterwards the user changes it by hand). Pure: map size, resolved choices,
// stamp catalog and random source in, map elements out. Order: water, center and plazas, river, streets, wall,
// buildings along the streets, ground of the built-up area, fields, forest, trees. Meters, radians inside.

import { ROLE } from './assetRoles.js';
import { clipRay, lineCrossings } from './geometry.js';
import { placeBuildings } from './frontage.js';
import { addFields, addForests, addGround, addRocks, addRubble, addTrees, addWall } from './landscape.js';
import {
    SEGMENT_KIND, addTerrain, areaElement, createSite, forceStamp, pathElement, preset, terrainOf,
} from './site.js';
import { STREET_LEVEL, buildStreets } from './streetNetwork.js';
import { TERRAIN_FEATURE } from './settlementOptions.js';
import { settlementRoadTexture } from '../patterns/roadTextures.js';

const SEGMENT_M = 25;
const CENTER_JITTER = 0.06;
const RIVER_COLOR = '#2f6fa3';
const RIVER_BANK_M = 1.5;
const MIN_RADIUS_M = 25;
/** The built-up area stays inside this share of the shorter map side (radius). */
const MAX_RADIUS_SHARE = 0.46;
const PURPOSE_PLOT_FACTOR = 2.5;
const SMALL_PLAZAS = { CITY: [1, 2], VILLAGE: [0, 0], RUIN: [0, 1] };

/**
 * Result: { terrain, objects, report }. terrain: ground, fields, forest, water, river, wall, streets and plazas
 * (layer "Gelände"); objects: stamps. report: what was wished and what was placed, so the UI can tell the user about gaps.
 */
export function generateSettlement({ widthM, heightM, choices, catalog, aspectOf, random, newId }) {
    const site = createSite({ widthM, heightM, choices, catalog, aspectOf, random, newId });
    const has = (feature) => choices.terrain.includes(feature);
    if (has(TERRAIN_FEATURE.COAST)) addCoast(site);
    site.center = settlementCenter(site);
    site.radius = settlementRadius(site);
    if (choices.rules.plazaRadiusM) addPlaza(site, site.center, random.range(...choices.rules.plazaRadiusM), true);
    if (has(TERRAIN_FEATURE.RIVER)) addRiver(site);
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
        objects: site.objects,
        report: { mapType: choices.mapType, population: choices.population, terrain: choices.terrain, ...buildings },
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

function addRiver(site) {
    const { widthM, heightM, random, center } = site;
    const edge = site.coast?.edge;
    const vertical = edge ? edge === 'TOP' || edge === 'BOTTOM' : random.chance(0.5);
    const offset = Math.min(widthM, heightM) * random.range(0.15, 0.28) * (random.chance(0.5) ? 1 : -1);
    const through = vertical ? { x: center.x + offset, y: center.y } : { x: center.x, y: center.y + offset };
    const angle = vertical ? Math.PI / 2 : 0;
    const ends = clipRay(through, Math.cos(angle), Math.sin(angle), widthM, heightM);
    if (!ends) return;
    const line = meanderLine(site, ends[0], ends[1]);
    const widthRiver = site.choices.mapType === 'CITY' ? random.range(7, 11) : random.range(4, 7);
    const river = { points: line, half: widthRiver / 2 };
    site.rivers.push(river);
    site.index.addLine(line, river.half + RIVER_BANK_M, SEGMENT_KIND.RIVER, 'river');
    addTerrain(site, 'river', pathElement(site, line, { color: RIVER_COLOR, widthM: widthRiver, dash: false, role: 'RIVER' }, 0.85));
}

/** Line with soft bends: the sideways offset drifts instead of jumping. */
function meanderLine(site, from, to) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const count = Math.max(2, Math.ceil(length / SEGMENT_M));
    const normal = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
    const points = [];
    let offset = 0;
    let drift = 0;
    for (let i = 0; i <= count; ++i) {
        const t = i / count;
        points.push(from.x + (to.x - from.x) * t + normal.x * offset, from.y + (to.y - from.y) * t + normal.y * offset);
        drift = drift * 0.7 + site.random.range(-1, 1) * 4;
        offset = Math.max(-SEGMENT_M * 1.5, Math.min(SEGMENT_M * 1.5, offset + drift));
    }
    return points;
}

// Plazas, bridges, harbour

function addPlaza(site, at, radius, main) {
    const { random, choices } = site;
    const corners = 20;
    const ring = Array.from({ length: corners }, (_, i) => {
        const angle = (2 * Math.PI * i) / corners;
        const r = radius * random.range(0.9, 1.1);
        return [at.x + Math.cos(angle) * r, at.y + Math.sin(angle) * r];
    }).flat();
    site.plazas.push({ x: at.x, y: at.y, radius });
    const ground = choices.mapType === 'CITY' ? (main ? 'flagstones' : 'cobblestone') : 'dirt';
    addTerrain(site, 'plazas', areaElement(site, ring, preset(ground), 0.6));
    const well = site.catalog.role(ROLE.WELL, random);
    if (well) forceStamp(site, well, at.x, at.y, radius * 0.25, random.range(0, Math.PI));
    if (!main) return;
    const bench = site.catalog.role(ROLE.BENCH, random);
    if (!bench) return;
    const count = random.int(2, 4);
    for (let i = 0; i < count; ++i) {
        const angle = (2 * Math.PI * i) / count + random.range(-0.3, 0.3);
        forceStamp(site, bench, at.x + Math.cos(angle) * radius * 0.75, at.y + Math.sin(angle) * radius * 0.75, 2, angle + Math.PI / 2);
    }
}

/** Small plazas at the ends of streets in the middle zone (where a street meets another one). */
function addSmallPlazas(site) {
    const { random } = site;
    const count = random.int(...SMALL_PLAZAS[site.choices.mapType]);
    const streets = site.streets.filter((street) => street.level === STREET_LEVEL.STREET);
    for (let placed = 0, attempt = 0; placed < count && attempt < 20 && streets.length > 0; ++attempt) {
        const street = random.pick(streets);
        const end = { x: street.points[street.points.length - 2], y: street.points[street.points.length - 1] };
        const distance = Math.hypot(end.x - site.center.x, end.y - site.center.y);
        const radius = random.range(6, 10);
        if (distance < site.radius * 0.3 || distance > site.radius * 0.8) continue;
        if (site.plazas.some((plaza) => Math.hypot(plaza.x - end.x, plaza.y - end.y) < plaza.radius + radius + 20)) continue;
        addPlaza(site, end, radius, false);
        ++placed;
    }
}

/** Bridges where a main road crosses a river (streets stop at the bank). */
function addBridges(site) {
    const mains = site.streets.filter((street) => street.level === STREET_LEVEL.MAIN);
    site.rivers.forEach((river) => mains.forEach((road) => {
        lineCrossings(road.points, river.points).forEach((crossing) => {
            const bridge = site.catalog.role(ROLE.BRIDGE, site.random);
            if (bridge) forceStamp(site, bridge, crossing.x, crossing.y, river.half * 2 + road.half * 4, crossing.angle);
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
