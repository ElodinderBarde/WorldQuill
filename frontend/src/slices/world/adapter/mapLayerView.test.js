import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    hiddenLayerKeys, NO_LAYER_KEY, showAllToggles, symbolGroupsByLayer, symbolKeyOf, toggleLayer, visibleOnSymbols,
} from './mapLayerView.js';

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

test('symbolGroupsByLayer counts the markers per layer and symbol', () => {
    const markers = [
        { id: 1, layerId: 5, flag: 'barbier' }, { id: 2, layerId: 5, flag: 'barbier' },
        { id: 3, layerId: 5, flag: 'schmied' }, { id: 4, layerId: null, flag: '' },
    ];
    assert.deepEqual(symbolGroupsByLayer(markers), {
        5: [{ key: '5|barbier', flag: 'barbier', count: 2 }, { key: '5|schmied', flag: 'schmied', count: 1 }],
        [NO_LAYER_KEY]: [{ key: `${NO_LAYER_KEY}|`, flag: '', count: 1 }],
    });
});

test('visibleOnSymbols hides one symbol of one layer only', () => {
    const barber = { id: 1, layerId: 5, flag: 'barbier' };
    const otherLayerBarber = { id: 2, layerId: 6, flag: 'barbier' };
    assert.deepEqual(visibleOnSymbols([barber, otherLayerBarber], [symbolKeyOf(barber)]), [otherLayerBarber]);
    assert.deepEqual(visibleOnSymbols([barber], []), [barber]);
});
