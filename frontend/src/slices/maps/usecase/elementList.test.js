import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    ALL_TYPES, clickSelection, dropOrder, elementCenter, elementName, elementRows, filterRows, movingIds, stepOrder,
} from './elementList.js';
import { createHistory, execute, moveElementsTo, redo, undo, undoLabel } from './history.js';
import { DROP_SIDE, moveElementsNextTo } from './mapDocument.js';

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

// Drawing order a (bottom) .. e (top); the list shows e first.
const orderOf = (document, layerId = 'l') => document.layers.find((entry) => entry.id === layerId).elements.map((element) => element.id);
const listOrder = (document) => [...orderOf(document)].reverse();
const other = { id: 'm', elements: [{ id: 'x' }, { id: 'y' }] };
const twoLayers = { layers: [layer, other] };

test('moving elements next to a target keeps their order and their layer', () => {
    assert.deepEqual(orderOf(moveElementsNextTo(twoLayers, ['a'], 'c', DROP_SIDE.FRONT)), ['b', 'c', 'a', 'd', 'e']);
    assert.deepEqual(orderOf(moveElementsNextTo(twoLayers, ['e', 'a'], 'c', DROP_SIDE.BACK)), ['b', 'a', 'e', 'c', 'd']);
    // Elements of another layer and a target that moves itself change nothing.
    const across = moveElementsNextTo(twoLayers, ['x'], 'c', DROP_SIDE.FRONT);
    assert.deepEqual([orderOf(across), orderOf(across, 'm')], [['a', 'b', 'c', 'd', 'e'], ['x', 'y']]);
    assert.equal(moveElementsNextTo(twoLayers, ['c'], 'c', DROP_SIDE.FRONT), twoLayers);
});

test('a drop further down in the list puts the row behind the target, further up in front of it', () => {
    const orderedIds = listOrder(twoLayers);
    const down = dropOrder({ orderedIds, selection: [], activeId: 'e', overId: 'b' });
    assert.deepEqual(down, { ids: ['e'], targetId: 'b', side: DROP_SIDE.BACK });
    assert.deepEqual(listOrder(moveElementsNextTo(twoLayers, down.ids, down.targetId, down.side)), ['d', 'c', 'b', 'e', 'a']);
    const up = dropOrder({ orderedIds, selection: [], activeId: 'a', overId: 'd' });
    assert.deepEqual(up, { ids: ['a'], targetId: 'd', side: DROP_SIDE.FRONT });
    assert.deepEqual(listOrder(moveElementsNextTo(twoLayers, up.ids, up.targetId, up.side)), ['e', 'a', 'd', 'c', 'b']);
    assert.equal(dropOrder({ orderedIds, selection: [], activeId: 'a', overId: 'a' }), null);
    assert.equal(dropOrder({ orderedIds, selection: [], activeId: 'a', overId: 'x' }), null);
});

test('a selected row drags the selected visible rows of the list; others and other layers stay', () => {
    const orderedIds = listOrder(twoLayers);
    assert.deepEqual(movingIds(orderedIds, ['a', 'x', 'd'], 'a'), ['d', 'a']);
    assert.deepEqual(movingIds(orderedIds, ['a', 'd'], 'c'), ['c']);
    const drop = dropOrder({ orderedIds, selection: ['a', 'd', 'x'], activeId: 'd', overId: 'b' });
    assert.deepEqual(drop, { ids: ['d', 'a'], targetId: 'b', side: DROP_SIDE.BACK });
    assert.deepEqual(listOrder(moveElementsNextTo(twoLayers, drop.ids, drop.targetId, drop.side)), ['e', 'c', 'b', 'd', 'a']);
    assert.equal(dropOrder({ orderedIds, selection: ['a', 'd'], activeId: 'd', overId: 'a' }), null);
});

test('with a filter the rows go next to the visible target; hidden rows keep their place', () => {
    const orderedIds = filterRows(elementRows(layer, assetsById), '', 'STAMP').map((row) => row.id);
    assert.deepEqual(orderedIds, ['d', 'a']);
    const drop = dropOrder({ orderedIds, selection: [], activeId: 'a', overId: 'd' });
    assert.deepEqual(listOrder(moveElementsNextTo(twoLayers, drop.ids, drop.targetId, drop.side)), ['e', 'a', 'd', 'c', 'b']);
});

test('keyboard moves go one visible place and stop at the list end', () => {
    const orderedIds = ['e', 'd', 'c', 'b', 'a'];
    assert.deepEqual(stepOrder({ orderedIds, selection: [], id: 'c', direction: -1 }), { ids: ['c'], targetId: 'd', side: DROP_SIDE.FRONT });
    assert.deepEqual(stepOrder({ orderedIds, selection: ['b', 'c'], id: 'c', direction: 1 }), { ids: ['c', 'b'], targetId: 'a', side: DROP_SIDE.BACK });
    assert.equal(stepOrder({ orderedIds, selection: [], id: 'e', direction: -1 }), null);
    assert.equal(stepOrder({ orderedIds, selection: [], id: 'a', direction: 1 }), null);
});

test('the reorder command is one undo step with its label', () => {
    const start = execute(createHistory(), twoLayers, moveElementsTo(['d', 'a'], 'b', DROP_SIDE.BACK));
    assert.deepEqual(orderOf(start.document), ['a', 'd', 'b', 'c', 'e']);
    assert.equal(undoLabel(start.history), 'Reihenfolge ändern');
    const back = undo(start.history, start.document);
    assert.deepEqual(orderOf(back.document), ['a', 'b', 'c', 'd', 'e']);
    assert.deepEqual(orderOf(redo(back.history, back.document).document), ['a', 'd', 'b', 'c', 'e']);
});
