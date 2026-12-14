import { test } from 'node:test';
import assert from 'node:assert/strict';

import { hiddenLayerKeys, NO_LAYER_KEY, showAllToggles, toggleLayer } from './mapLayerView.js';

const TRADE = { id: 1, name: 'Handel', hiddenByDefault: false };
const DWELLINGS = { id: 2, name: 'Wohnhäuser', hiddenByDefault: true };
const LAYERS = [TRADE, DWELLINGS];

test('a layer hidden by default is hidden until the user shows it', () => {
    assert.deepEqual(hiddenLayerKeys([], LAYERS), ['2']);
    assert.deepEqual(hiddenLayerKeys(toggleLayer([], '2'), LAYERS), []);
});

test('older stored keys still hide the normal layers', () => {
    assert.deepEqual(hiddenLayerKeys(['1', NO_LAYER_KEY], LAYERS), ['1', '2', NO_LAYER_KEY]);
});

test('show all toggles only the layers hidden by default', () => {
    assert.deepEqual(showAllToggles(LAYERS), ['2']);
    assert.deepEqual(hiddenLayerKeys(showAllToggles(LAYERS), LAYERS), []);
});
