import { test } from 'node:test';
import assert from 'node:assert/strict';

import { drawnLayerShown, GRID_LAYER, toggleDrawnLayer } from './drawnMapLayerView.js';

const objects = { key: 'objekte', hiddenByDefault: false };
const sewer = { key: 'kanal', hiddenByDefault: true };

test('without overrides the default of the editor counts', () => {
    assert.equal(drawnLayerShown(null, 7, objects), true);
    assert.equal(drawnLayerShown(undefined, 7, sewer), false);
    assert.equal(drawnLayerShown({}, 7, GRID_LAYER), false);
});

test('toggling stores an override per map', () => {
    const overrides = toggleDrawnLayer(null, 7, sewer);

    assert.equal(drawnLayerShown(overrides, 7, sewer), true);
    assert.equal(drawnLayerShown(overrides, 8, sewer), false);
    assert.equal(drawnLayerShown(toggleDrawnLayer(overrides, 7, sewer), 7, sewer), false);
});
