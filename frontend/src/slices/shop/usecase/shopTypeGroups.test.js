import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SHOP_GROUP, groupedShopTypeOptions, shopGroupOf, shopTypeKey } from './shopTypeGroups.js';

test('the name key matches the building flags', () => {
    assert.equal(shopTypeKey('Magische Gegenstände'), 'magische_gegenstaende');
    assert.equal(shopTypeKey(' Einkauf (Diverses) '), 'einkauf_diverses');
});

test('every shop type gets a fixed group, unknown types are "Sonstiges"', () => {
    assert.equal(shopGroupOf('Taverne'), SHOP_GROUP.FOOD);
    assert.equal(shopGroupOf('Schmiede'), SHOP_GROUP.CRAFT);
    assert.equal(shopGroupOf('Wohnhaus'), SHOP_GROUP.HOUSING);
    assert.equal(shopGroupOf('Drachenhort'), SHOP_GROUP.OTHER);
});

test('options come in group order, alphabetical inside a group', () => {
    const options = groupedShopTypeOptions([{ id: 1, name: 'Taverne' }, { id: 2, name: 'Bogner' }, { id: 3, name: 'Bank' },
        { id: 4, name: 'Schmiede' }]);
    assert.deepEqual(options.map((option) => option.label), ['Bogner', 'Schmiede', 'Taverne', 'Bank']);
    assert.equal(options[0].group, 'Handwerk');
});
