import { test } from 'node:test';
import assert from 'node:assert/strict';

import { mirrorStamps } from '../mapDocument.js';
import { ROLE, createAssetCatalog } from './assetRoles.js';
import { boxSegmentDistance, boxesOverlap, distanceToLine } from './geometry.js';
import { createRandom } from './random.js';
import { generateSettlement } from './settlementGenerator.js';
import { DENSITY, emptySettlementChoices, resolveSettlementChoices, TERRAIN_FEATURE } from './settlementOptions.js';
import { createSpatialIndex } from './spatialIndex.js';

// Library with house series (key prefixes hd-house-, hd-row-, hd-long-, hd-farm-): the street side is the bottom edge.
let nextAssetId = 0;
const asset = (key, section, extra = {}) => ({
    id: ++nextAssetId, key: `system-${key}`, name: key, section, style: 'Standard', mapTypes: [], own: false, buildingFlag: null,
    sizeMinMeters: 8, sizeMaxMeters: 14, footprintCellsWide: 6, footprintCellsHigh: 4, ...extra,
});
const SERIES = [
    ...[1, 2, 3].map((n) => asset(`hd-house-${n}`, 'BUILDING', { sizeMinMeters: 6, sizeMaxMeters: 11, footprintCellsWide: 5 })),
    ...[1, 2].map((n) => asset(`hd-row-${n}`, 'BUILDING', { sizeMinMeters: 8, sizeMaxMeters: 12, footprintCellsWide: 3, footprintCellsHigh: 5 })),
    ...[1, 2].map((n) => asset(`hd-long-${n}`, 'BUILDING', { sizeMinMeters: 11, sizeMaxMeters: 17 })),
    asset('hd-farm-1', 'BUILDING', { sizeMinMeters: 12, sizeMaxMeters: 20 }),
];
const LIBRARY = [
    ...SERIES,
    asset('hd-townhall', 'BUILDING', { buildingFlag: 'rathaus', sizeMinMeters: 20, sizeMaxMeters: 30 }),
    asset('hd-brewery', 'BUILDING', { buildingFlag: 'taverne', sizeMinMeters: 12, sizeMaxMeters: 20 }),
    asset('hd-tree', 'DECO', { sizeMinMeters: 4, sizeMaxMeters: 12, footprintCellsWide: 2, footprintCellsHigh: 2 }),
    asset('hd-bridge', 'STRUCTURE', { sizeMinMeters: 8, sizeMaxMeters: 40, footprintCellsWide: 10, footprintCellsHigh: 3 }),
];
const byId = new Map(LIBRARY.map((entry) => [entry.id, entry]));
const VILLAGE = { widthM: 300, heightM: 200, input: { mapType: 'VILLAGE', population: 250, terrain: [TERRAIN_FEATURE.FIELDS] } };
const CITY = { widthM: 500, heightM: 400, input: { mapType: 'CITY', population: 2400, terrain: [TERRAIN_FEATURE.FIELDS], walled: true } };
/** Row houses may touch: the generator allows 0.05 m on each side. */
const TOUCH_M = 0.1;

function generate(seed, { widthM, heightM, input }, library = LIBRARY) {
    const random = createRandom(seed);
    const choices = resolveSettlementChoices({ ...emptySettlementChoices(null), ...input }, random);
    let next = 0;
    const catalog = createAssetCatalog(library, 'Standard', choices.mapType);
    const result = generateSettlement({ widthM, heightM, choices, catalog, aspectOf: () => null, random, newId: () => `g${++next}` });
    return { choices, catalog, ...result };
}

const boxOf = (stamp) => ({ x: stamp.x, y: stamp.y, w: stamp.w, h: stamp.h, angle: (stamp.rotation * Math.PI) / 180 });
const isBuilding = (stamp) => byId.get(stamp.assetId)?.section === 'BUILDING';
const roadsOf = (terrain) => terrain.filter((element) => element.style?.role === 'ROAD');
const distanceToRoads = (roads, x, y) => Math.min(...roads.map((road) => distanceToLine(x, y, road.points)));

test('the same seed gives the same city, another seed another one', () => {
    const first = generate(21, CITY);
    const second = generate(21, CITY);
    assert.deepEqual([first.terrain, first.streets, first.objects, first.report], [second.terrain, second.streets, second.objects, second.report]);
    assert.notDeepEqual(generate(21, CITY).objects, generate(22, CITY).objects);
});

test('buildings of a city do not overlap and keep off the roads', () => {
    const { objects, streets } = generate(4, CITY);
    const roads = roadsOf(streets);
    const buildings = objects.filter(isBuilding).map(boxOf);
    assert.ok(buildings.length > 100);
    buildings.forEach((box, i) => {
        const inner = { ...box, w: box.w - TOUCH_M, h: box.h - TOUCH_M };
        buildings.slice(i + 1).forEach((other) => assert.ok(!boxesOverlap(inner, other), 'no overlap'));
        roads.forEach((road) => {
            for (let p = 0; p + 3 < road.points.length; p += 2) {
                const distance = boxSegmentDistance(box, road.points[p], road.points[p + 1], road.points[p + 2], road.points[p + 3]);
                assert.ok(distance >= road.style.widthM / 2, 'off the road');
            }
        });
    });
});

test('houses of a series turn their bottom edge (street side) to the nearest street', () => {
    [VILLAGE, CITY].forEach((setup) => {
        const { objects, streets, catalog } = generate(8, setup);
        const roads = roadsOf(streets);
        const series = objects.filter((stamp) => catalog.facesStreet(byId.get(stamp.assetId)));
        const facing = series.filter((stamp) => {
            const angle = (stamp.rotation * Math.PI) / 180;
            // Local "down" of the picture in map coordinates.
            const down = { x: -Math.sin(angle), y: Math.cos(angle) };
            const reach = stamp.h / 2;
            const front = distanceToRoads(roads, stamp.x + down.x * reach, stamp.y + down.y * reach);
            const back = distanceToRoads(roads, stamp.x - down.x * reach, stamp.y - down.y * reach);
            return front < back;
        });
        // Corner houses may be nearer to a cross street than to their own street.
        assert.ok(facing.length >= series.length * 0.9, `${facing.length} of ${series.length} face a street`);
    });
});

test('element counts stay within the limits of the canvas', () => {
    const village = generate(8, VILLAGE);
    const city = generate(8, CITY);
    const elements = (result) => result.objects.length + result.terrain.length + result.streets.length;
    assert.ok(elements(village) < 600, `village ${elements(village)}`);
    assert.ok(elements(city) < 2000, `city ${elements(city)}`);
    assert.equal(city.report.houses.placed, city.report.houses.wanted);
});

test('density and wall follow the choices; an empty choice is decided by chance', () => {
    const walled = generate(5, { ...CITY, input: { ...CITY.input, walled: true, density: DENSITY.DENSE } });
    const open = generate(5, { ...CITY, input: { ...CITY.input, walled: false } });
    assert.equal(walled.choices.density, DENSITY.DENSE);
    assert.ok(walled.terrain.some((element) => element.style?.role === 'WALL'));
    assert.ok(!open.terrain.some((element) => element.style?.role === 'WALL'));
    const random = createRandom(1);
    const resolved = resolveSettlementChoices({ ...emptySettlementChoices(null), mapType: 'CITY' }, random);
    assert.ok(Object.values(DENSITY).includes(resolved.density));
    assert.equal(typeof resolved.walled, 'boolean');
});

test('a series replaces the old house list; missing row and town houses fall back to houses', () => {
    const random = createRandom(3);
    const full = createAssetCatalog(LIBRARY, 'Standard', 'CITY');
    assert.ok(full.role(ROLE.ROW_HOUSE, random).key.startsWith('system-hd-row-'));
    const housesOnly = createAssetCatalog(LIBRARY.filter((entry) => !/hd-(row|long)-/.test(entry.key)), 'Standard', 'CITY');
    assert.ok(housesOnly.hasRole(ROLE.ROW_HOUSE));
    assert.ok(housesOnly.role(ROLE.TOWN_HOUSE, random).key.startsWith('system-hd-house-'));
    const { report } = generate(6, CITY, LIBRARY.filter((entry) => !/hd-(row|long|farm)-/.test(entry.key)));
    assert.ok(report.houses.placed > 0);
});

test('some generated houses are mirrored; mirroring twice gives the stamp back', () => {
    const { objects } = generate(8, CITY);
    assert.ok(objects.some((stamp) => stamp.flipX === true));
    assert.ok(objects.every((stamp) => stamp.flipX === undefined || stamp.flipX === true));
    const stamp = objects.find((entry) => !entry.flipX);
    const path = { id: 'p', type: 'PATH', points: [0, 0, 1, 1] };
    const [mirrored, samePath] = mirrorStamps([stamp, path]);
    assert.equal(mirrored.flipX, true);
    assert.equal(samePath, path);
    assert.deepEqual(mirrorStamps([mirrored])[0], stamp);
});

test('spatial index finds boxes and segments only in their neighbourhood', () => {
    const index = createSpatialIndex(16);
    index.addBox({ x: 10, y: 10, w: 6, h: 4, angle: 0 });
    assert.ok(index.boxBlocked({ x: 14.9, y: 10, w: 4, h: 4, angle: 0 }, 0));
    assert.ok(!index.boxBlocked({ x: 14.95, y: 10, w: 4, h: 4, angle: 0 }, -0.1), 'a small overlap is allowed with a negative gap');
    assert.ok(index.boxBlocked({ x: 15.5, y: 10, w: 4, h: 4, angle: 0 }, 1), 'a gap keeps neighbours away');
    assert.ok(!index.boxBlocked({ x: 60, y: 60, w: 4, h: 4, angle: 0 }, 0.5));
    index.addLine([0, 50, 100, 50], 3, 'ROAD', 'a');
    assert.ok(index.boxNearSegment({ x: 50, y: 54.5, w: 4, h: 4, angle: 0 }, 0));
    assert.ok(!index.boxNearSegment({ x: 50, y: 56, w: 4, h: 4, angle: 0 }, 0.5));
    assert.equal(index.nearestSegment(50, 70, 26)?.distance, 20);
    assert.equal(index.nearestSegment(50, 70, 10), null);
});

test('box to segment distance is exact for rotated boxes', () => {
    const box = { x: 0, y: 0, w: 4, h: 2, angle: Math.PI / 2 };
    assert.ok(Math.abs(boxSegmentDistance(box, 3, -10, 3, 10) - 2) < 1e-9);
    assert.equal(boxSegmentDistance(box, -5, 0, 5, 0), 0);
});
