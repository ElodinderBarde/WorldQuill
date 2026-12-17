import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createRandom } from './random.js';
import { createInteriorCatalog } from './interiorGenerator.js';
import { buildingsWithoutInterior, interiorElementIds, interiorMapRequest, interiorTypeOf, townBuildings } from './townInteriors.js';

const layer = (kind, elements, level = 0) => ({ id: `${kind}${level}`, kind, level, elements });
const stamp = (id, assetId, w = 10, h = 8, extra = {}) => ({ id, type: 'STAMP', assetId, x: 5, y: 5, w, h, rotation: 0, ...extra });
const ASSETS = new Map([
    [1, { id: 1, name: 'Schmiede klein', buildingFlag: 'schmied' }],
    [2, { id: 2, name: 'Baum', buildingFlag: null }],
    [3, { id: 3, name: 'Questzeichen', buildingFlag: 'quest' }],
    [4, { id: 4, name: 'Hof', buildingFlag: 'bauernhaus' }],
]);

test('interiorTypeOf: own type, alias, fallback, no building', () => {
    assert.equal(interiorTypeOf('taverne'), 'taverne');
    assert.equal(interiorTypeOf('bauernhaus'), 'wohnhaus');
    assert.equal(interiorTypeOf('musikgeschaeft'), 'gemischwarenladen');
    assert.equal(interiorTypeOf('quest'), null);
    assert.equal(interiorTypeOf(null), null);
});

test('townBuildings: only building stamps of the ground level, with shop name and clamped size', () => {
    const document = {
        layers: [
            layer('OBJECTS', [stamp('a', 1, 10, 8, { shopName: ' Eisenhand ' }), stamp('b', 2), stamp('c', 3), stamp('d', 4, 2, 90)]),
            layer('OBJECTS', [stamp('e', 1)], 1),
            layer('NOTES', [stamp('f', 1)]),
        ],
    };
    assert.deepEqual(townBuildings(document, ASSETS), [
        { elementId: 'a', name: 'Eisenhand', buildingType: 'schmied', widthM: 12, heightM: 10 },
        { elementId: 'd', name: 'Hof', buildingType: 'wohnhaus', widthM: 6, heightM: 42 },
    ]);
});

test('an interior is generated once per stamp', () => {
    const summaries = [{ sourceMapId: 7, sourceElementId: 'a' }, { sourceMapId: 8, sourceElementId: 'd' }, { sourceMapId: null }];
    const existing = interiorElementIds(summaries, 7);
    assert.deepEqual([...existing], ['a']);
    assert.deepEqual(buildingsWithoutInterior([{ elementId: 'a' }, { elementId: 'd' }], existing), [{ elementId: 'd' }]);
});

test('interiorMapRequest: interior map of the place with the source and generated floors', () => {
    let next = 0;
    const { request, report } = interiorMapRequest({
        building: { elementId: 'a', name: 'Eisenhand', buildingType: 'schmied', widthM: 12, heightM: 10 },
        townMap: { id: 7, placeId: 3, worldId: 2 },
        catalog: createInteriorCatalog([], () => null),
        random: createRandom(1),
        newId: () => `id${++next}`,
    });
    assert.equal(request.name, 'Eisenhand (Innen)');
    assert.equal(request.type, 'INTERIOR');
    assert.deepEqual([request.placeId, request.worldId, request.sourceMapId, request.sourceElementId], [3, 2, 7, 'a']);
    assert.deepEqual(request.document.size, { widthM: 12, heightM: 10 });
    assert.ok(request.document.layers.some((entry) => entry.elements.length > 0));
    assert.equal(report.buildingType, 'schmied');
});
