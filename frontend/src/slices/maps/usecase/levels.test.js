import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    isEditable, isLevelHidden, layerGroups, layerOpacity, swapPartnerIndex, toggleLevelHidden,
} from './levels.js';
import { ABOVE_MODE, LAYER_KIND, VISIBILITY } from './mapDocument.js';

const layer = (id, level, kind = LAYER_KIND.OBJECTS) => ({ id, level, kind, visibility: VISIBILITY.VISIBLE, locked: false, elements: [] });
// Drawing order bottom first: ground, roads, grid, upper floor, cellar, roofs.
const layers = [layer('ground', 0, LAYER_KIND.TERRAIN), layer('roads', 0), layer('grid', 0, LAYER_KIND.GRID),
    layer('upper', 1), layer('cellar', -1), layer('roofs', 1)];
const document = { levels: { active: 1, above: ABOVE_MODE.PARTIAL }, layers };

test('the layer list groups the layers by level, top level first, the grid apart', () => {
    const { grids, groups } = layerGroups(document);
    assert.deepEqual(grids.map((entry) => entry.id), ['grid']);
    assert.deepEqual(groups.map((group) => [group.level, group.name, group.active]),
        [[1, 'Obergeschoss (+1)', true], [0, 'Boden (0)', false], [-1, 'Untergrund (-1)', false]]);
    assert.deepEqual(groups.map((group) => group.layers.map((entry) => entry.id)), [['roofs', 'upper'], ['roads', 'ground'], ['cellar']]);
    assert.ok(groups.every((group) => !group.hidden));
});

test('the eye of a level hides its layers, not the grid, and is stored with the levels', () => {
    const hidden = toggleLevelHidden(document.levels, 0);
    assert.deepEqual(hidden, { active: 1, above: ABOVE_MODE.PARTIAL, hidden: [0] });
    assert.equal(isLevelHidden(hidden, 0), true);
    assert.equal(layerOpacity(layers[1], hidden), 0);
    assert.equal(layerOpacity(layers[2], hidden), 1, 'grid');
    assert.equal(isEditable({ ...layers[1] }, { ...hidden, active: 0 }), false);
    assert.equal(layerGroups({ ...document, levels: hidden }).groups[1].hidden, true);
    assert.deepEqual(toggleLevelHidden(toggleLevelHidden(hidden, -1), 0), { active: 1, above: ABOVE_MODE.PARTIAL, hidden: [-1] });
    assert.deepEqual(toggleLevelHidden(hidden, 0), document.levels, 'no empty list in the document');
});

test('the arrows swap a layer with the next layer of its own group', () => {
    assert.equal(swapPartnerIndex(layers, 'upper', 1), 5, 'over the cellar to the roofs');
    assert.equal(swapPartnerIndex(layers, 'roofs', 1), -1);
    assert.equal(swapPartnerIndex(layers, 'roads', -1), 0);
    assert.equal(swapPartnerIndex(layers, 'roads', 1), -1, 'the grid and other levels are not partners');
    assert.equal(swapPartnerIndex(layers, 'grid', 1), -1);
    assert.equal(swapPartnerIndex(layers, 'unknown', 1), -1);
});
