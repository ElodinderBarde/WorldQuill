import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    arrowStep, canFillShape, caveLayerFor, cliffLayerFor, createArea, createNote, createPath, createStroke, DEFAULT_TOOL_SETTINGS,
    duplicateElements, filledShape, hasSquareEnds, moveElement, pathStyle, snapPoint, snapStampCenter, targetLayerFor,
    withSquareEnds,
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

test('square ends: the style field cap, removed again for round ends', () => {
    const style = pathStyle({ ...DEFAULT_TOOL_SETTINGS, pathSquareEnds: true });
    assert.ok(hasSquareEnds(style));
    assert.ok(!hasSquareEnds(pathStyle(DEFAULT_TOOL_SETTINGS)));
    assert.equal('cap' in withSquareEnds(style, false), false);
    assert.ok(hasSquareEnds(withSquareEnds({ color: '#000' }, true)));
});

test('"Füllen": a painting stroke or a path becomes an area with the same points and the area fill', () => {
    const stroke = { id: 's', type: 'STROKE', points: [0, 0, 10, 0, 10, 10], brush: { mode: 'TIP' }, round: 0.5 };
    assert.ok(canFillShape(stroke));
    assert.ok(canFillShape({ id: 'p', type: 'PATH', points: [0, 0, 1, 1] }));
    assert.ok(!canFillShape({ ...stroke, brush: { mode: 'BLEND' } }));
    assert.ok(!canFillShape({ id: 'a', type: 'AREA', points: [] }));
    const area = filledShape('a', stroke, DEFAULT_TOOL_SETTINGS);
    assert.equal(area.type, 'AREA');
    assert.equal(area.round, 0.5);
    assert.deepEqual(area.fill, DEFAULT_TOOL_SETTINGS.areaFill);
    assert.equal(area.points.length, 6);
});

test('a cliff goes to the active terrain layer, else to the top terrain layer, not onto the buildings', () => {
    const ground = { id: 'g', kind: 'TERRAIN', level: 0, visibility: 'VISIBLE', locked: false, elements: [] };
    const streets = { id: 's', kind: 'TERRAIN', level: 0, visibility: 'VISIBLE', locked: false, elements: [] };
    const objects = { id: 'o', kind: 'OBJECTS', level: 0, visibility: 'VISIBLE', locked: false, elements: [] };
    const document = { levels: { active: 0 }, activeLayerId: 'o', layers: [ground, streets, objects] };
    assert.equal(cliffLayerFor(document).id, 's');
    assert.equal(cliffLayerFor({ ...document, activeLayerId: 'g' }).id, 'g');
    assert.equal(cliffLayerFor({ ...document, layers: [objects] }).id, 'o');
});

test('the cave goes to the layer that has one, else to the terrain layer', () => {
    const terrain = { id: 't', kind: 'TERRAIN', level: 0, visibility: 'VISIBLE', locked: false, elements: [] };
    const objects = { id: 'o', kind: 'OBJECTS', level: 0, visibility: 'VISIBLE', locked: false, elements: [] };
    const document = { levels: { active: 0 }, activeLayerId: 'o', layers: [terrain, objects] };
    assert.equal(caveLayerFor(document).id, 't');
    const withCave = { ...document, layers: [terrain, { ...objects, elements: [{ id: 'c', type: 'AREA', cave: {} }] }] };
    assert.equal(caveLayerFor(withCave).id, 'o');
});
