import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ALL_TYPES, clickSelection, elementCenter, elementName, elementRows, filterRows } from './elementList.js';

const assetsById = new Map([[1, { id: 1, name: 'Eiche' }]]);
const layer = {
    id: 'l', elements: [
        { id: 'a', type: 'STAMP', assetId: 1, x: 2, y: 3, w: 1, h: 1 },
        { id: 'b', type: 'PATH', points: [0, 0, 10, 4], style: { role: 'ROAD' } },
        { id: 'c', type: 'NOTE', x: 1, y: 1, text: '  Hier wohnt der Schmied  ' },
        { id: 'd', type: 'STAMP', assetId: 7, x: 0, y: 0, w: 1, h: 1 },
        { id: 'e', type: 'AREA', points: [0, 0, 4, 0, 4, 2], parts: [[10, 10, 12, 10, 12, 12]] },
    ],
};

test('names: asset name, kind of path, text of a note, missing asset', () => {
    assert.equal(elementName(layer.elements[0], assetsById), 'Eiche');
    assert.equal(elementName(layer.elements[1], assetsById), 'Pfad: Strasse');
    assert.equal(elementName(layer.elements[2], assetsById), 'Hier wohnt der Schmied');
    assert.equal(elementName(layer.elements[3], assetsById), 'Stempel (Asset fehlt)');
    assert.equal(elementName(layer.elements[4], assetsById), 'Fläche');
});

test('rows show the top element first; search and type filter combine', () => {
    const rows = elementRows(layer, assetsById);
    assert.deepEqual(rows.map((row) => row.id), ['e', 'd', 'c', 'b', 'a']);
    assert.deepEqual(filterRows(rows, 'eich', ALL_TYPES).map((row) => row.id), ['a']);
    assert.deepEqual(filterRows(rows, '', 'STAMP').map((row) => row.id), ['d', 'a']);
    assert.deepEqual(filterRows(rows, 'schmied', 'STAMP'), []);
});

test('the centre of an element covers all its parts', () => {
    assert.deepEqual(elementCenter(layer.elements[0]), { x: 2, y: 3 });
    assert.deepEqual(elementCenter(layer.elements[1]), { x: 5, y: 2 });
    assert.deepEqual(elementCenter(layer.elements[4]), { x: 6, y: 6 });
});

test('click, ctrl click and shift click on rows', () => {
    const orderedIds = ['e', 'd', 'c', 'b', 'a'];
    assert.deepEqual(clickSelection({ selection: ['a'], id: 'c', anchorId: 'a', orderedIds, ctrl: false, shift: false }), ['c']);
    assert.deepEqual(clickSelection({ selection: ['a'], id: 'c', anchorId: 'a', orderedIds, ctrl: true, shift: false }), ['a', 'c']);
    assert.deepEqual(clickSelection({ selection: ['a', 'c'], id: 'c', anchorId: 'a', orderedIds, ctrl: true, shift: false }), ['a']);
    assert.deepEqual(clickSelection({ selection: ['e'], id: 'c', anchorId: 'a', orderedIds, ctrl: false, shift: true }), ['c', 'b', 'a']);
    assert.deepEqual(clickSelection({ selection: ['e'], id: 'c', anchorId: 'a', orderedIds, ctrl: true, shift: true }), ['e', 'c', 'b', 'a']);
    assert.deepEqual(clickSelection({ selection: [], id: 'c', anchorId: null, orderedIds, ctrl: false, shift: true }), ['c']);
});
