import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createAssetCatalog } from './assetRoles.js';
import { boxesOverlap, boxInsideRect, clipRay, distanceToLine, walkLine } from './geometry.js';
import { createRandom } from './random.js';
import { generateSettlement } from './settlementGenerator.js';
import { emptySettlementChoices, resolveSettlementChoices, settlementChoiceErrors, TERRAIN_FEATURE } from './settlementOptions.js';

const asset = (id, key, section, extra = {}) => ({
    id, key: `system-${key}`, name: key, section, style: 'Standard', mapTypes: [], own: false, buildingFlag: null,
    sizeMinMeters: 8, sizeMaxMeters: 14, footprintCellsWide: 6, footprintCellsHigh: 4, ...extra,
});

const LIBRARY = [
    asset(1, 'hd-house-a', 'BUILDING'),
    asset(2, 'hd-townhall', 'BUILDING', { buildingFlag: 'rathaus', sizeMinMeters: 20, sizeMaxMeters: 30 }),
    asset(3, 'hd-brewery', 'BUILDING', { buildingFlag: 'taverne' }),
    asset(4, 'hd-smithy', 'BUILDING', { buildingFlag: 'schmiede' }),
    asset(5, 'hd-tree', 'DECO', { sizeMinMeters: 4, sizeMaxMeters: 8, footprintCellsWide: 2, footprintCellsHigh: 2 }),
    asset(6, 'hd-bridge', 'STRUCTURE', { sizeMinMeters: 8, sizeMaxMeters: 40, footprintCellsWide: 10, footprintCellsHigh: 3 }),
    asset(7, 'hd-field', 'STRUCTURE', { sizeMinMeters: 20, sizeMaxMeters: 60 }),
    asset(8, 'house-small', 'BUILDING', { style: 'Simpel' }),
    asset(9, 'hd-harbour', 'STRUCTURE', { sizeMinMeters: 40, sizeMaxMeters: 120 }),
];

function generate(seed, input) {
    const random = createRandom(seed);
    const choices = resolveSettlementChoices({ ...emptySettlementChoices(null), ...input }, random);
    let next = 0;
    const result = generateSettlement({
        widthM: 300, heightM: 200, choices, catalog: createAssetCatalog(LIBRARY, 'Standard', choices.mapType),
        aspectOf: () => null, random, newId: () => `g${++next}`,
    });
    return { choices, ...result };
}

const boxOf = (stamp) => ({ x: stamp.x, y: stamp.y, w: stamp.w, h: stamp.h, angle: (stamp.rotation * Math.PI) / 180 });
const buildingIds = new Set([1, 2, 3, 4, 8]);

test('empty choices become a complete settlement', () => {
    const { choices, streets, objects, report } = generate(7, {});
    assert.ok(['VILLAGE', 'CITY', 'RUIN'].includes(choices.mapType));
    assert.ok(choices.population > 0 && choices.houses > 0);
    assert.ok(streets.some((element) => element.style?.role === 'ROAD'));
    assert.ok(objects.length > 0);
    assert.ok(report.houses.placed > 0);
});

test('the same seed gives the same settlement', () => {
    assert.deepEqual(generate(42, { mapType: 'VILLAGE' }).objects, generate(42, { mapType: 'VILLAGE' }).objects);
    assert.notDeepEqual(generate(42, { mapType: 'VILLAGE' }).objects, generate(43, { mapType: 'VILLAGE' }).objects);
});

test('buildings stay on the map, off the roads and do not overlap', () => {
    const { objects, streets } = generate(3, { mapType: 'VILLAGE', population: 120, terrain: [] });
    const buildings = objects.filter((stamp) => buildingIds.has(stamp.assetId)).map(boxOf);
    const roads = streets.filter((element) => element.style?.role === 'ROAD');
    buildings.forEach((box, i) => {
        assert.ok(boxInsideRect(box, 300, 200, 0), 'inside the map');
        assert.ok(roads.every((road) => distanceToLine(box.x, box.y, road.points) > road.style.widthM / 2), 'off the road');
        buildings.slice(i + 1).forEach((other) => assert.ok(!boxesOverlap(box, other), 'no overlap'));
    });
});

test('purpose buildings follow the population; missing stamps are reported', () => {
    const { report } = generate(5, { mapType: 'CITY', population: 600, inhabitantsPerPurpose: 100, terrain: [] });
    assert.equal(report.purposes.wanted, 6);
    assert.ok(report.purposes.placed.includes('rathaus'));
    assert.ok(report.purposes.missing.includes('kirche'));
    assert.ok(report.purposes.placed.every((flag) => ['rathaus', 'taverne', 'schmiede'].includes(flag)));
});

test('the wished style wins; other styles only fill gaps', () => {
    const { objects } = generate(9, { mapType: 'VILLAGE', population: 60, terrain: [] });
    assert.ok(!objects.some((stamp) => stamp.assetId === 8), 'no Simpel house while a Standard house exists');
});

test('a river gets bridges where roads cross it; the coast gets water and a harbour', () => {
    const river = generate(11, { mapType: 'VILLAGE', population: 80, terrain: [TERRAIN_FEATURE.RIVER] });
    assert.ok(river.terrain.some((element) => element.style?.role === 'RIVER'));
    assert.ok(river.objects.some((stamp) => stamp.assetId === 6));
    const coast = generate(12, { mapType: 'CITY', population: 700, terrain: [TERRAIN_FEATURE.COAST] });
    assert.ok(coast.terrain.some((element) => element.type === 'AREA' && element.fill.pattern.pattern === 'water'));
    assert.ok(coast.objects.some((stamp) => stamp.assetId === 9));
});

test('invalid numbers are refused', () => {
    assert.equal(settlementChoiceErrors({ population: 0, inhabitantsPerPurpose: null }).length, 1);
    assert.equal(settlementChoiceErrors({ population: 12.5, inhabitantsPerPurpose: 2 }).length, 2);
    assert.deepEqual(settlementChoiceErrors({ population: null, inhabitantsPerPurpose: null }), []);
});

test('geometry helpers', () => {
    assert.deepEqual(clipRay({ x: 5, y: 5 }, 1, 0, 10, 10), [{ x: 0, y: 5 }, { x: 10, y: 5 }]);
    assert.deepEqual(walkLine([0, 0, 10, 0], 4).map((point) => point.x), [0, 4, 8]);
    assert.equal(walkLine([0, 0, 10, 0, 10, 10], Infinity, 15)[0].y, 5);
    assert.ok(boxesOverlap({ x: 0, y: 0, w: 4, h: 2, angle: 0 }, { x: 3, y: 0, w: 4, h: 2, angle: Math.PI / 4 }));
    assert.ok(!boxesOverlap({ x: 0, y: 0, w: 4, h: 2, angle: 0 }, { x: 0, y: 3, w: 4, h: 2, angle: 0 }));
});

test('the command puts terrain and stamps into their layers and creates missing layers', async () => {
    const { createDocument } = await import('../mapDocument.js');
    const { createHistory, execute, undo } = await import('../history.js');
    let next = 0;
    const newId = () => `l${++next}`;
    const { settlementCommand } = await import('./settlementCommand.js');
    const result = { terrain: [{ id: 't', type: 'AREA', points: [0, 0, 1, 0, 1, 1] }], objects: [{ id: 'o', type: 'STAMP', assetId: 1, x: 1, y: 1, w: 1, h: 1, rotation: 0 }] };
    const document = createDocument({ widthM: 10, heightM: 10, metersPerPixel: 0.1, background: { pattern: 'grass' }, grid: null }, newId);
    const done = execute(createHistory(), document, settlementCommand(document, result, newId));
    const kinds = (doc) => doc.layers.map((layer) => `${layer.kind}:${layer.elements.map((element) => element.id).join('')}`);
    assert.deepEqual(kinds(done.document).filter((entry) => !entry.startsWith('GRID') && !entry.startsWith('NOTES')), ['TERRAIN:t', 'OBJECTS:o']);
    assert.deepEqual(undo(done.history, done.document).document, document);

    const bare = { ...document, layers: document.layers.filter((layer) => layer.kind === 'NOTES') };
    const created = execute(createHistory(), bare, settlementCommand(bare, result, newId)).document;
    assert.deepEqual(kinds(created), ['TERRAIN:t', 'OBJECTS:o', 'NOTES:']);
});

test('streets and plazas get the terrain layer "Strassen" between terrain and objects', async () => {
    const { createDocument } = await import('../mapDocument.js');
    const { createHistory, execute } = await import('../history.js');
    const { settlementCommand } = await import('./settlementCommand.js');
    let next = 0;
    const newId = () => `s${++next}`;
    const result = {
        terrain: [{ id: 't', type: 'AREA', points: [0, 0, 1, 0, 1, 1] }],
        streets: [{ id: 'r', type: 'PATH', points: [0, 0, 1, 1] }],
        objects: [{ id: 'o', type: 'STAMP', assetId: 1, x: 1, y: 1, w: 1, h: 1, rotation: 0 }],
    };
    const document = createDocument({ widthM: 10, heightM: 10, metersPerPixel: 0.1, background: { pattern: 'grass' }, grid: null }, newId);
    const bare = { ...document, layers: [] };
    const layers = (doc) => doc.layers.map((layer) => `${layer.kind}:${layer.name}:${layer.elements.map((element) => element.id).join('')}`);

    const first = execute(createHistory(), bare, settlementCommand(bare, result, newId)).document;
    assert.deepEqual(layers(first), ['TERRAIN:Gelände:t', 'TERRAIN:Strassen:r', 'OBJECTS:Objekte:o']);

    const again = execute(createHistory(), first, settlementCommand(first, result, newId)).document;
    assert.deepEqual(layers(again), ['TERRAIN:Gelände:tt', 'TERRAIN:Strassen:rr', 'OBJECTS:Objekte:oo']);
});

test('the command keeps the population in the document, undo removes it', async () => {
    const { createDocument } = await import('../mapDocument.js');
    const { createHistory, execute, undo } = await import('../history.js');
    const { settlementCommand } = await import('./settlementCommand.js');
    let next = 0;
    const newId = () => `p${++next}`;
    const document = createDocument({ widthM: 10, heightM: 10, metersPerPixel: 0.1, background: { pattern: 'grass' }, grid: null }, newId);
    const result = { terrain: [], objects: [], report: { population: 120 } };

    const done = execute(createHistory(), document, settlementCommand(document, result, newId));

    assert.equal(done.document.population, 120);
    assert.equal(undo(done.history, done.document).document.population, null);
});

test('generated streets get a surface that fits the map type', () => {
    const textures = (mapType) => new Set(generate(11, { mapType, terrain: [] }).streets
        .filter((element) => element.style?.role === 'ROAD')
        .map((element) => element.style.texture));
    const city = textures('CITY');
    assert.ok(city.has('FLAGSTONES'), 'city main roads are paved');
    assert.ok(!city.has(undefined), 'every street has a surface');
    assert.ok(textures('VILLAGE').has('GRAVEL'));
});
