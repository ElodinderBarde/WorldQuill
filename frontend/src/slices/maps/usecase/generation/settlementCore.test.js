import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createAssetCatalog } from './assetRoles.js';
import { boxSegmentDistance, distanceToLine, lineCrossings, polygonCenter } from './geometry.js';
import { planPurposes } from './purposePlan.js';
import { createRandom } from './random.js';
import { generateSettlement } from './settlementGenerator.js';
import { RIVER_COURSE, emptySettlementChoices, resolveSettlementChoices, TERRAIN_FEATURE } from './settlementOptions.js';

// Library with house series, several purpose buildings, bridge, well and benches.
let nextAssetId = 0;
const asset = (key, section, extra = {}) => ({
    id: ++nextAssetId, key: `system-${key}`, name: key, section, style: 'Standard', mapTypes: [], own: false, buildingFlag: null,
    sizeMinMeters: 8, sizeMaxMeters: 14, footprintCellsWide: 6, footprintCellsHigh: 4, ...extra,
});
const PURPOSE_FLAGS = ['rathaus', 'kirche', 'taverne', 'schmied', 'gemischwarenladen', 'bank', 'baeckerei', 'stallung', 'apotheke', 'metzgerei'];
const LIBRARY = [
    ...[1, 2, 3].map((n) => asset(`hd-house-${n}`, 'BUILDING', { sizeMinMeters: 6, sizeMaxMeters: 11, footprintCellsWide: 5 })),
    ...[1, 2].map((n) => asset(`hd-row-${n}`, 'BUILDING', { sizeMinMeters: 8, sizeMaxMeters: 12, footprintCellsWide: 3, footprintCellsHigh: 5 })),
    ...[1, 2].map((n) => asset(`hd-long-${n}`, 'BUILDING', { sizeMinMeters: 11, sizeMaxMeters: 17 })),
    asset('hd-farm-1', 'BUILDING', { sizeMinMeters: 12, sizeMaxMeters: 20 }),
    ...PURPOSE_FLAGS.map((flag) => asset(`hd-shop-${flag}-1`, 'BUILDING', { buildingFlag: flag, sizeMinMeters: 10, sizeMaxMeters: 22 })),
    asset('hd-tree', 'DECO', { sizeMinMeters: 4, sizeMaxMeters: 12, footprintCellsWide: 2, footprintCellsHigh: 2 }),
    asset('hd-bridge', 'STRUCTURE', { sizeMinMeters: 8, sizeMaxMeters: 40, footprintCellsWide: 10, footprintCellsHigh: 3 }),
    asset('well', 'DECO', { sizeMinMeters: 2, sizeMaxMeters: 5, footprintCellsWide: 2, footprintCellsHigh: 2 }),
    asset('hd-bench', 'DECO', { sizeMinMeters: 1.5, sizeMaxMeters: 2.5, footprintCellsWide: 2, footprintCellsHigh: 1 }),
];
const byId = new Map(LIBRARY.map((entry) => [entry.id, entry]));
const BRIDGE_ID = LIBRARY.find((entry) => entry.key === 'system-hd-bridge').id;
const CITY = { widthM: 500, heightM: 400, input: { mapType: 'CITY', population: 2400, inhabitantsPerPurpose: 240, terrain: [], walled: false } };
const RIVER_CITY = {
    ...CITY,
    input: { ...CITY.input, terrain: [TERRAIN_FEATURE.RIVER], riverCourse: RIVER_COURSE.THROUGH, walled: true },
};
const RIVER_VILLAGE = {
    widthM: 300, heightM: 200, input: { mapType: 'VILLAGE', population: 250, terrain: [TERRAIN_FEATURE.RIVER], riverCourse: RIVER_COURSE.THROUGH },
};

function generate(seed, { widthM, heightM, input }) {
    const random = createRandom(seed);
    const choices = resolveSettlementChoices({ ...emptySettlementChoices(null), ...input }, random);
    let next = 0;
    const catalog = createAssetCatalog(LIBRARY, 'Standard', choices.mapType);
    return generateSettlement({ widthM, heightM, choices, catalog, aspectOf: () => null, random, newId: () => `g${++next}` });
}

const boxOf = (stamp) => ({ x: stamp.x, y: stamp.y, w: stamp.w, h: stamp.h, angle: (stamp.rotation * Math.PI) / 180 });
const isBuilding = (stamp) => byId.get(stamp.assetId)?.section === 'BUILDING';
const flagOf = (stamp) => byId.get(stamp.assetId)?.buildingFlag ?? null;
const rolePaths = (terrain, role) => terrain.filter((element) => element.style?.role === role);
/** Plazas lie above the roads in the streets; the main plaza is the first of them. */
function mainPlazaOf(terrain) {
    const lastRoad = terrain.findLastIndex((element) => element.style?.role === 'ROAD');
    return terrain.find((element, index) => index > lastRoad && element.type === 'AREA');
}
const closedLine = (path) => (path.closed ? [...path.points, path.points[0], path.points[1]] : path.points);

/** Flags of the purpose buildings, nearest to the main plaza first: the look of the town core. */
function coreFlags(result) {
    const plaza = polygonCenter(mainPlazaOf(result.streets).points);
    return result.objects
        .filter((stamp) => flagOf(stamp))
        .map((stamp) => ({ flag: flagOf(stamp), distance: Math.hypot(stamp.x - plaza.x, stamp.y - plaza.y) }))
        .sort((a, b) => a.distance - b.distance)
        .map((entry) => entry.flag);
}

test('the same seed gives the same town core, river and wall', () => {
    const first = generate(31, RIVER_CITY);
    const second = generate(31, RIVER_CITY);
    assert.deepEqual([first.terrain, first.streets, first.objects, first.report], [second.terrain, second.streets, second.objects, second.report]);
});

test('different seeds give different town cores', () => {
    // Six purpose buildings, ten kinds in the library: the seed chooses the kinds and their order.
    const setup = { ...CITY, input: { ...CITY.input, inhabitantsPerPurpose: 400 } };
    const results = [1, 2, 3, 4, 5, 6].map((seed) => generate(seed, setup));
    const kinds = results.map((result) => [...new Set(coreFlags(result))].sort().join(','));
    assert.ok(new Set(kinds).size >= 3, `kinds: ${kinds.join(' | ')}`);
    // Stamps come in placing order: the first purpose building gets the place nearest to the center.
    const placing = results.map((result) => result.objects.filter((stamp) => flagOf(stamp)).map(flagOf).join(','));
    assert.ok(new Set(placing).size >= 5, `placing order: ${placing.join(' | ')}`);
    const nearest = results.map((result) => coreFlags(result).slice(0, 3).join(','));
    assert.ok(new Set(nearest).size >= 4, `nearest to the plaza: ${nearest.join(' | ')}`);
});

test('the town hall or the church stands at the plaza of a city; purpose buildings are mirrored too', () => {
    [1, 2, 3, 4].forEach((seed) => {
        const flags = coreFlags(generate(seed, CITY));
        assert.ok(['rathaus', 'kirche'].includes(flags[0]) || ['rathaus', 'kirche'].includes(flags[1]), flags.slice(0, 3).join(','));
    });
    const mirrored = [1, 2, 3].flatMap((seed) => generate(seed, CITY).objects.filter((stamp) => flagOf(stamp) && stamp.flipX));
    assert.ok(mirrored.length > 0);
});

test('the purpose plan keeps the essential flags and the count, and varies the rest with the seed', () => {
    const plan = (seed) => planPurposes({ mapType: 'CITY', count: 8, hasPurpose: (flag) => flag !== 'kirche', random: createRandom(seed) });
    const first = plan(1);
    assert.equal(first.wished.length, 8);
    assert.deepEqual(first.wished.slice(0, 3), ['rathaus', 'taverne', 'kirche']);
    assert.deepEqual(first.missing, ['kirche']);
    assert.equal(first.built.length, 8);
    assert.equal(first.built[0], 'rathaus');
    assert.ok(!first.built.includes('kirche'));
    const others = [2, 3, 4, 5].map((seed) => plan(seed).built.join(','));
    assert.ok(new Set([first.built.join(','), ...others]).size >= 4);
    assert.deepEqual(plan(1), first);
});

test('a river through the town crosses the core and keeps off the main plaza', () => {
    [RIVER_CITY, RIVER_VILLAGE].forEach((setup) => [1, 2, 3].forEach((seed) => {
        const { terrain, streets } = generate(seed, setup);
        const [river] = rolePaths(terrain, 'RIVER');
        const plazaArea = mainPlazaOf(streets);
        const plaza = polygonCenter(plazaArea.points);
        const plazaReach = Math.max(...Array.from({ length: plazaArea.points.length / 2 }, (_, i) =>
            Math.hypot(plazaArea.points[2 * i] - plaza.x, plazaArea.points[2 * i + 1] - plaza.y)));
        const distance = distanceToLine(plaza.x, plaza.y, river.points);
        assert.ok(distance < plazaReach + 50, `river ${distance.toFixed(1)} m from the plaza (seed ${seed})`);
        for (let i = 0; i < plazaArea.points.length; i += 2) {
            const edge = distanceToLine(plazaArea.points[i], plazaArea.points[i + 1], river.points);
            assert.ok(edge > river.style.widthM / 2, `plaza edge in the river (seed ${seed})`);
        }
    }));
});

test('every road over the river has a bridge, streets get bridges too', () => {
    let streetBridges = 0;
    [1, 2, 3, 4].forEach((seed) => {
        const { terrain, streets, objects } = generate(seed, RIVER_CITY);
        const [river] = rolePaths(terrain, 'RIVER');
        const bridges = objects.filter((stamp) => stamp.assetId === BRIDGE_ID);
        const mainWidth = Math.max(...rolePaths(streets, 'ROAD').map((road) => road.style.widthM));
        rolePaths(streets, 'ROAD').forEach((road) => lineCrossings(road.points, river.points).forEach((crossing) => {
            assert.ok(bridges.some((bridge) => Math.hypot(bridge.x - crossing.x, bridge.y - crossing.y) < 0.01), `bridge missing (seed ${seed})`);
            if (road.style.widthM < mainWidth) ++streetBridges;
        }));
    });
    assert.ok(streetBridges > 0, 'no street crosses the river');
});

test('no building stands on the river; the wall has a water gate', () => {
    [1, 2, 3].forEach((seed) => {
        const { terrain, objects } = generate(seed, RIVER_CITY);
        const [river] = rolePaths(terrain, 'RIVER');
        objects.filter(isBuilding).map(boxOf).forEach((box) => {
            for (let p = 0; p + 3 < river.points.length; p += 2) {
                const distance = boxSegmentDistance(box, river.points[p], river.points[p + 1], river.points[p + 2], river.points[p + 3]);
                assert.ok(distance >= river.style.widthM / 2, `building on the river (seed ${seed})`);
            }
        });
        const walls = rolePaths(terrain, 'WALL');
        assert.ok(walls.length > 0 && walls.every((wall) => !wall.closed), `no water gate (seed ${seed})`);
        walls.forEach((wall) => assert.deepEqual(lineCrossings(closedLine(wall), river.points), [], `wall over the river (seed ${seed})`));
    });
});
