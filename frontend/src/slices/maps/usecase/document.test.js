import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    addElements, addLayer, batch, canRedo, canUndo, changeElements, changeSetting, createHistory, deleteElements,
    deleteLayer, execute, mergeLayerDown, redo, reorderElements, sealLast, undo, undoLabel,
} from './history.js';
import { ABOVE_MODE, VISIBILITY } from './mapDocument.js';
import {
    acceptsElement, createDocument, createLayer, drawingGroups, elementCount, findElement, LAYER_KIND, mergeTarget, moveElementsInLayer,
    reorderLayers, snapGrid, usedAssetIds,
} from './mapDocument.js';
import { isEditable, layerOpacity, levelName, nextVisibility, usedLevels } from './levels.js';
import {
    applyTypeDefaults, cellCount, createMapRequest, initialChoices, isComplete, stepErrors, stepWarnings, WIZARD_STEP,
} from './mapWizard.js';

const ids = () => {
    let next = 0;
    return () => `id${++next}`;
};

const baseDocument = () => createDocument({
    widthM: 30, heightM: 20, metersPerPixel: 0.02, background: { pattern: 'grass' },
    grid: { shape: 'SQUARE', cellM: 1.5, color: '#000000', opacity: 0.3 },
}, ids());

const stamp = (id, assetId = 1) => ({ id, type: 'STAMP', assetId, x: 1, y: 1, w: 2, h: 2, rotation: 0 });

test('a new document has terrain, objects, grid and notes; objects are active', () => {
    const document = baseDocument();
    assert.equal(document.schemaVersion, 1);
    assert.deepEqual(document.layers.map((layer) => layer.kind), ['TERRAIN', 'OBJECTS', 'GRID', 'NOTES']);
    assert.equal(document.activeLayerId, document.layers[1].id);
    assert.equal(snapGrid(document).cellM, 1.5);
});

test('grid layers take no elements, notes layers no stamps', () => {
    assert.equal(acceptsElement(createLayer({ id: 'g', kind: LAYER_KIND.GRID }), 'STAMP'), false);
    assert.equal(acceptsElement(createLayer({ id: 'n', kind: LAYER_KIND.NOTES }), 'STAMP'), false);
    assert.equal(acceptsElement(createLayer({ id: 'n', kind: LAYER_KIND.NOTES }), 'NOTE'), true);
});

test('undo and redo of adding, changing and deleting elements', () => {
    const start = baseDocument();
    const layerId = start.activeLayerId;
    let state = { history: createHistory(), document: start };
    state = execute(state.history, state.document, addElements(layerId, [stamp('a'), stamp('b', 2)]));
    const moved = { ...stamp('a'), x: 9 };
    state = execute(state.history, state.document, changeElements([stamp('a')], [moved], 'Verschieben'));
    state = execute(state.history, state.document, deleteElements(['b']));
    assert.equal(elementCount(state.document), 1);
    assert.equal(findElement(state.document, 'a').x, 9);

    state = undo(state.history, state.document);
    assert.equal(elementCount(state.document), 2);
    assert.equal(state.document.layers[1].elements[1].id, 'b', 'b is back at its old place');
    state = undo(state.history, state.document);
    assert.equal(findElement(state.document, 'a').x, 1);
    assert.equal(undoLabel(state.history), 'Element hinzufügen');
    state = redo(state.history, state.document);
    assert.equal(findElement(state.document, 'a').x, 9);
    assert.ok(canUndo(state.history) && canRedo(state.history));
    assert.equal(elementCount(start), 0, 'the start document never changes');
});

test('commands with the same merge key become one undo step until sealed', () => {
    const start = baseDocument();
    let state = { history: createHistory(), document: start };
    const bg = (pattern) => ({ ...start.background, pattern });
    state = execute(state.history, state.document, changeSetting('background', bg('grass'), bg('sand'), 'Untergrund', 'bg'));
    state = execute(state.history, state.document, changeSetting('background', bg('sand'), bg('snow'), 'Untergrund', 'bg'));
    assert.equal(state.history.past.length, 1);
    state = undo(state.history, state.document);
    assert.equal(state.document.background.pattern, 'grass');
    state = redo(state.history, state.document);
    state = { ...state, history: sealLast(state.history) };
    state = execute(state.history, state.document, changeSetting('background', bg('snow'), bg('water'), 'Untergrund', 'bg'));
    assert.equal(state.history.past.length, 2);
});

test('a new action clears the redo list', () => {
    const start = baseDocument();
    let state = execute(createHistory(), start, addElements(start.activeLayerId, [stamp('a')]));
    state = undo(state.history, state.document);
    state = execute(state.history, state.document, addElements(start.activeLayerId, [stamp('b')]));
    assert.equal(canRedo(state.history), false);
});

test('adding and deleting layers is undoable and keeps the active layer', () => {
    const start = baseDocument();
    const layer = createLayer({ id: 'x', name: 'Brücken', kind: LAYER_KIND.OBJECTS, level: 1 });
    let state = execute(createHistory(), start, addLayer(layer, 2));
    assert.equal(state.document.activeLayerId, 'x');
    state = execute(state.history, state.document, deleteLayer(layer, 2, start.activeLayerId));
    assert.equal(state.document.layers.length, 4);
    state = undo(state.history, state.document);
    assert.equal(state.document.layers[2].id, 'x');
});

test('batch applies and reverts in the right order', () => {
    const start = baseDocument();
    const layerId = start.activeLayerId;
    const command = batch([addElements(layerId, [stamp('a')]), changeElements([stamp('a')], [{ ...stamp('a'), x: 5 }])], 'Einfügen');
    const applied = command.apply(start);
    assert.equal(findElement(applied, 'a').x, 5);
    assert.equal(elementCount(command.revert(applied)), 0);
});

test('order of layers and elements', () => {
    const start = baseDocument();
    const reversed = reorderLayers(start, [...start.layers].reverse().map((layer) => layer.id));
    assert.equal(reversed.layers[0].kind, 'NOTES');
    const layerId = start.activeLayerId;
    const withThree = addElements(layerId, [stamp('a'), stamp('b'), stamp('c')]).apply(start);
    const top = moveElementsInLayer(withThree, ['a'], Infinity);
    assert.deepEqual(top.layers[1].elements.map((e) => e.id), ['b', 'c', 'a']);
    const down = moveElementsInLayer(withThree, ['c'], -1);
    assert.deepEqual(down.layers[1].elements.map((e) => e.id), ['a', 'c', 'b']);
});

test('used assets include stamps, textures and brush tips', () => {
    const start = baseDocument();
    const document = addElements(start.activeLayerId, [
        stamp('a', 3),
        { id: 'f', type: 'AREA', points: [], fill: { mode: 'TEXTURE', textureAssetId: 4 } },
        { id: 's', type: 'STROKE', points: [], brush: { mode: 'TIP', assetId: 5 } },
        stamp('b', 3),
    ]).apply(start);
    assert.deepEqual(usedAssetIds(document).sort(), [3, 4, 5]);
});

test('levels: above the active level transparent or hidden, below fully visible', () => {
    const levels = { active: 0, above: ABOVE_MODE.PARTIAL };
    const layer = (level, visibility = VISIBILITY.VISIBLE) => ({ level, visibility, locked: false });
    assert.equal(layerOpacity(layer(-1), levels), 1);
    assert.equal(layerOpacity(layer(1), levels), 0.25);
    assert.equal(layerOpacity(layer(1), { ...levels, above: ABOVE_MODE.HIDDEN }), 0);
    assert.equal(layerOpacity(layer(0, VISIBILITY.PARTIAL), levels), 0.4);
    assert.equal(layerOpacity(layer(0, VISIBILITY.HIDDEN), levels), 0);
    assert.equal(isEditable(layer(1), levels), false);
    assert.equal(isEditable({ ...layer(0), locked: true }, levels), false);
    assert.equal(nextVisibility(VISIBILITY.HIDDEN), VISIBILITY.VISIBLE);
    assert.equal(levelName(-1), 'Untergrund (-1)');
    assert.deepEqual(usedLevels({ levels: { active: 2 }, layers: [{ level: -1 }] }), [2, 0, -1]);
});

test('wizard: type defaults, checks and request', () => {
    const choices = initialChoices('BATTLEMAP');
    assert.equal(choices.grid.cellM, 1.5);
    assert.deepEqual(cellCount(choices), { columns: 24, rows: 16 });
    assert.deepEqual(stepErrors(WIZARD_STEP.BINDING, choices), ['Die Karte braucht einen Namen.']);
    const named = { ...applyTypeDefaults(choices, 'VILLAGE'), name: ' Kaltenbach ', placeId: 11 };
    assert.equal(named.grid, null);
    assert.equal(isComplete(named), true);
    assert.deepEqual(stepErrors(WIZARD_STEP.SIZE, { ...named, widthM: 1 }).length, 1);
    assert.equal(stepWarnings(WIZARD_STEP.SIZE, { ...named, widthM: 20000, metersPerPixel: 0.1 }).length, 1);
    const request = createMapRequest(named, ids());
    assert.equal(request.name, 'Kaltenbach');
    assert.equal(request.placeId, 11);
    assert.equal(request.document.layers.some((layer) => layer.kind === 'GRID'), false);
});

test('reordering elements is undoable', () => {
    const layer = { id: 'L', name: 'L', kind: 'OBJECTS', level: 0, visibility: 'VISIBLE', locked: false, elements: ['a', 'b', 'c'].map((id) => ({ id })) };
    const start = { history: createHistory(), document: { layers: [layer], levels: { active: 0 } } };
    const moved = execute(start.history, start.document, reorderElements(['a'], Infinity));
    assert.deepEqual(moved.document.layers[0].elements.map((e) => e.id), ['b', 'c', 'a']);
    const back = undo(moved.history, moved.document);
    assert.deepEqual(back.document.layers[0].elements.map((e) => e.id), ['a', 'b', 'c']);
});

test('merging a layer down keeps the drawing order and undo restores both layers', () => {
    const start = baseDocument();
    const [terrain, objects] = start.layers;
    const withElements = execute(createHistory(), start, batch([
        addElements(terrain.id, [stamp('t1')]), addElements(objects.id, [stamp('o1'), stamp('o2')]),
    ], 'Setup')).document;
    assert.equal(mergeTarget(withElements, objects.id).id, terrain.id);
    assert.equal(mergeTarget(withElements, terrain.id), null, 'the lowest layer has no layer below');
    assert.equal(mergeTarget(withElements, start.layers[3].id), null, 'notes do not go onto the grid');

    const layer = withElements.layers[1];
    const merged = execute(createHistory(), withElements, mergeLayerDown(layer, withElements.layers[0], 1, withElements.activeLayerId));
    assert.equal(merged.document.layers.length, 3);
    assert.deepEqual(merged.document.layers[0].elements.map((element) => element.id), ['t1', 'o1', 'o2']);
    assert.equal(merged.document.activeLayerId, terrain.id);

    const back = undo(merged.history, merged.document).document;
    assert.deepEqual(back.layers.map((entry) => entry.elements.length), [1, 2, 0, 0]);
    assert.equal(back.activeLayerId, withElements.activeLayerId);
});

const blendStroke = (id) => ({ id, type: 'STROKE', points: [0, 0, 1, 1], brush: { mode: 'BLEND', sizeM: 1, opacity: 1 } });

test('a layer with blend strokes gets its own canvas; the background stays in the first group', () => {
    const layers = baseDocument().layers;
    const withBlend = layers.map((layer, index) => (index === 1 ? { ...layer, elements: [blendStroke('b1')] } : layer));
    const groups = drawingGroups(withBlend);
    assert.deepEqual(groups.map((group) => [group.isolated, group.layers.map((layer) => layer.kind)]), [
        [false, ['TERRAIN']], [true, ['OBJECTS']], [false, ['GRID', 'NOTES']],
    ]);
    const lowest = layers.map((layer, index) => (index === 0 ? { ...layer, elements: [blendStroke('b2')] } : layer));
    assert.deepEqual(drawingGroups(lowest).map((group) => group.layers.length), [0, 1, 3]);
    assert.deepEqual(drawingGroups(layers).map((group) => group.layers.length), [4]);
});

test('a layer with blend strokes does not merge down', () => {
    const document = baseDocument();
    const objects = { ...document.layers[1], elements: [blendStroke('b1')] };
    const withBlend = { ...document, layers: [document.layers[0], objects, ...document.layers.slice(2)] };
    assert.equal(mergeTarget(withBlend, objects.id), null);
});
