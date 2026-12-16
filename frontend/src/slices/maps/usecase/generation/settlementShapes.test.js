import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createAssetCatalog } from './assetRoles.js';
import { lineCrossings } from './geometry.js';
import { createRandom } from './random.js';
import { generateSettlement } from './settlementGenerator.js';
import {
    MAX_GATES, SETTLEMENT_SHAPE, emptySettlementChoices, resolveSettlementChoices, settlementChoiceErrors,
} from './settlementOptions.js';

let nextAssetId = 0;
const asset = (key, section, extra = {}) => ({
    id: ++nextAssetId, key: `system-${key}`, name: key, section, style: 'Standard', mapTypes: [], own: false, buildingFlag: null,
    sizeMinMeters: 8, sizeMaxMeters: 14, footprintCellsWide: 6, footprintCellsHigh: 4, ...extra,
});
const LIBRARY = [
    ...[1, 2, 3].map((n) => asset(`hd-house-${n}`, 'BUILDING', { sizeMinMeters: 6, sizeMaxMeters: 11, footprintCellsWide: 5 })),
    asset('hd-shop-taverne-1', 'BUILDING', { buildingFlag: 'taverne', sizeMinMeters: 10, sizeMaxMeters: 18 }),
    asset('hd-tree', 'DECO', { sizeMinMeters: 4, sizeMaxMeters: 12, footprintCellsWide: 2, footprintCellsHigh: 2 }),
];
const CITY = { mapType: 'CITY', population: 1600, inhabitantsPerPurpose: 200, terrain: [] };

function generate(seed, input, { widthM = 500, heightM = 400 } = {}) {
    const random = createRandom(seed);
    const choices = resolveSettlementChoices({ ...emptySettlementChoices(null), ...input }, random);
    let next = 0;
    const catalog = createAssetCatalog(LIBRARY, 'Standard', choices.mapType);
    return { choices, ...generateSettlement({ widthM, heightM, choices, catalog, aspectOf: () => null, random, newId: () => `s${++next}` }) };
}

const roles = (elements, role) => elements.filter((element) => element.style?.role === role);
const closedLine = (path) => (path.closed ? [...path.points, path.points[0], path.points[1]] : path.points);

test('the shape and the gates follow the choices; without wall there are no gates', () => {
    const random = createRandom(3);
    const walled = resolveSettlementChoices({ ...emptySettlementChoices(null), ...CITY, walled: true, gates: 3, shape: SETTLEMENT_SHAPE.GRID }, random);
    assert.equal(walled.shape, SETTLEMENT_SHAPE.GRID);
    assert.equal(walled.gates, 3);
    const open = resolveSettlementChoices({ ...emptySettlementChoices(null), ...CITY, walled: false, gates: 3 }, random);
    assert.equal(open.gates, 0);
    assert.ok(Object.values(SETTLEMENT_SHAPE).includes(open.shape));
    assert.equal(settlementChoiceErrors({ ...emptySettlementChoices(null), gates: MAX_GATES + 1 }).length, 1);
});

test('every main road leaves through a gate; no street crosses the wall', () => {
    [1, 2, 3, 4].forEach((seed) => {
        const { terrain, streets } = generate(seed, { ...CITY, walled: true, gates: 3, shape: SETTLEMENT_SHAPE.ROUND });
        const walls = roles(terrain, 'WALL');
        const roads = roles(streets, 'ROAD');
        assert.ok(walls.length >= 3, `three gates give at least three wall pieces (seed ${seed})`);
        walls.forEach((wall) => roads.forEach((road) => {
            assert.deepEqual(lineCrossings(closedLine(wall), closedLine(road)), [], `street over the wall (seed ${seed})`);
        }));
    });
});

test('a grid town has four straight main roads at right angles', () => {
    const { streets } = generate(7, { ...CITY, walled: false, shape: SETTLEMENT_SHAPE.GRID });
    const mains = roles(streets, 'ROAD').filter((road) => road.style.widthM >= 6);
    assert.equal(mains.length, 4);
    mains.forEach((road) => {
        const { points } = road;
        const first = Math.atan2(points[3] - points[1], points[2] - points[0]);
        // The last point may be clamped to the map edge: the segment before it shows the course.
        const last = Math.atan2(points.at(-3) - points.at(-5), points.at(-4) - points.at(-6));
        assert.ok(Math.abs(Math.sin(first - last)) < 0.05, 'main road of a grid town bends');
    });
});

test('a ring road is one closed street around the core', () => {
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    const results = seeds.map((seed) => generate(seed, { ...CITY, walled: false, shape: SETTLEMENT_SHAPE.ROUND }));
    const withRing = results.filter((result) => result.report.ringRoad);
    assert.ok(withRing.length > 0, 'no seed drew a ring road');
    withRing.forEach((result) => assert.equal(roles(result.streets, 'ROAD').filter((road) => road.closed).length, 1));
    results.filter((result) => !result.report.ringRoad)
        .forEach((result) => assert.equal(roles(result.streets, 'ROAD').filter((road) => road.closed).length, 0));
});
