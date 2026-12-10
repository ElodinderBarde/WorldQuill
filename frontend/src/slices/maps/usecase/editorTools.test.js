import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    arrowStep, createArea, createNote, createPath, createStroke, DEFAULT_TOOL_SETTINGS, duplicateElements, moveElement,
    snapPoint, snapStampCenter, targetLayerFor,
} from './editorTools.js';
import { createDocument, ELEMENT_TYPE, updateLayer } from './mapDocument.js';
import { GRID_SHAPE } from './grid.js';

let counter = 0;
const newId = () => `id-${++counter}`;
const style = { pattern: 'grass', base: '#00ff00', accent: '#008800', tileSize: 1, contrast: 0.5, patches: 0 };
const documentWithGrid = () => createDocument({
    widthM: 30, heightM: 20, metersPerPixel: 0.05, background: style,
    grid: { shape: GRID_SHAPE.SQUARE, cellM: 1.5, color: '#000000', opacity: 0.3 },
}, newId);

test('new stamps go to the active layer, notes to the notes layer', () => {
    const document = documentWithGrid();
    assert.equal(targetLayerFor(document, ELEMENT_TYPE.STAMP).name, 'Objekte');
    assert.equal(targetLayerFor(document, ELEMENT_TYPE.NOTE).name, 'Notizen');
});

test('a locked active layer passes new elements to another fitting layer, none fits gives null', () => {
    let document = documentWithGrid();
    document = updateLayer(document, document.activeLayerId, { locked: true });
    assert.equal(targetLayerFor(document, ELEMENT_TYPE.STAMP).name, 'Gelände');
    document = { ...document, levels: { ...document.levels, active: 1 } };
    assert.equal(targetLayerFor(document, ELEMENT_TYPE.STAMP), null);
});

test('factories build the element shapes of the document', () => {
    const settings = DEFAULT_TOOL_SETTINGS;
    const path = createPath('p', [0, 0, 3, 0], settings);
    assert.equal(path.type, ELEMENT_TYPE.PATH);
    assert.equal(path.style.role, 'WALL');
    const area = createArea('a', [0, 0, 3, 0, 3, 3], settings);
    assert.equal(area.fill.mode, 'PATTERN');
    assert.equal(area.stroke, null);
    assert.deepEqual(createNote('n', 1, 2, '#fff').text, 'Notiz');
});

test('a freehand stroke drops points on a straight line', () => {
    const raw = [0, 0, 1, 0, 2, 0, 3, 0, 4, 0];
    assert.deepEqual(createStroke('s', raw, DEFAULT_TOOL_SETTINGS.brush).points, [0, 0, 4, 0]);
});

test('moving and duplicating keep the shape and give new ids', () => {
    const stamp = { id: 's', type: ELEMENT_TYPE.STAMP, x: 1, y: 2, w: 1, h: 1 };
    const path = { id: 'p', type: ELEMENT_TYPE.PATH, points: [0, 0, 1, 1] };
    assert.deepEqual(moveElement(stamp, 2, 3), { ...stamp, x: 3, y: 5 });
    assert.deepEqual(moveElement(path, 1, 1).points, [1, 1, 2, 2]);
    const copies = duplicateElements([stamp, path], newId, 1.5);
    assert.notEqual(copies[0].id, 's');
    assert.equal(copies[0].x, 2.5);
});

test('snapping works only with a grid', () => {
    const grid = { shape: GRID_SHAPE.SQUARE, cellM: 1.5 };
    assert.deepEqual(snapPoint(null, 1.1, 2.2), { x: 1.1, y: 2.2 });
    assert.deepEqual(snapPoint(grid, 1.1, 2.2), { x: 1.5, y: 1.5 });
    assert.deepEqual(snapStampCenter(grid, { footprintCellsWide: 2, footprintCellsHigh: 1 }, 1.1, 2.2), { x: 1.5, y: 2.25 });
    assert.equal(arrowStep(grid, false), 1.5);
    assert.equal(arrowStep(null, true), 5);
});
