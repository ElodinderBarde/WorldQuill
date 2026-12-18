import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    allShopsChecked, deletableShopIds, SHOP_SORT, sortShopEntries, toggledAllShops, toggledShopId, withCounts,
} from './shopTable.js';
import { toShopCountsById } from '../adapter/shopConverter.js';

const shop = (id, name, shopTypeName, counts = null) => ({ id, name, shopTypeName, counts });
const household = (id, name) => ({ id, name, household: true, shopTypeName: 'Wohnhaus' });
const names = (entries) => entries.map((entry) => entry.name);

test('toShopCountsById maps the rows of GET /api/shops/counts by shop id', () => {
    const counts = toShopCountsById([{ shopId: 4, employees: 2, customers: 1, itemEntries: 3, itemQuantity: 12 }]);
    assert.deepEqual(counts.get(4), { employees: 2, customers: 1, itemEntries: 3, itemQuantity: 12 });
    assert.equal(toShopCountsById(null).size, 0);
});

test('withCounts gives shops their counts, null without row, and leaves dwellings alone', () => {
    const countsById = toShopCountsById([{ shopId: 1, employees: 2, customers: 0, itemEntries: 1, itemQuantity: 5 }]);
    const [first, second, dwelling] = withCounts([shop(1, 'A', 'Taverne'), shop(2, 'B', 'Taverne'), household('h9', 'Haus')], countsById);
    assert.equal(first.counts.itemQuantity, 5);
    assert.equal(second.counts, null);
    assert.equal(dwelling.counts, undefined);
});

test('sortShopEntries keeps the group order by default and sorts by name inside a group', () => {
    const entries = [shop(1, 'Zum Eber', 'Taverne'), household('h1', 'Haus Alt'), shop(2, 'Amboss', 'Schmiede'), shop(3, 'Adler', 'Taverne')];
    assert.deepEqual(names(sortShopEntries(entries, SHOP_SORT.GROUP)), ['Amboss', 'Adler', 'Zum Eber', 'Haus Alt']);
    assert.deepEqual(names(sortShopEntries(entries, SHOP_SORT.NAME)), ['Adler', 'Amboss', 'Haus Alt', 'Zum Eber']);
    assert.deepEqual(names(sortShopEntries(entries, undefined)), ['Amboss', 'Adler', 'Zum Eber', 'Haus Alt']);
});

test('sortShopEntries by count puts the largest first and entries without counts last', () => {
    const entries = [
        shop(1, 'Klein', 'Taverne', { employees: 1, customers: 0, itemEntries: 1, itemQuantity: 3 }),
        household('h1', 'Haus'),
        shop(2, 'Gross', 'Taverne', { employees: 5, customers: 2, itemEntries: 9, itemQuantity: 40 }),
        shop(3, 'Neu', 'Taverne'),
    ];
    assert.deepEqual(names(sortShopEntries(entries, SHOP_SORT.EMPLOYEES)), ['Gross', 'Klein', 'Haus', 'Neu']);
    assert.deepEqual(names(sortShopEntries(entries, SHOP_SORT.ITEMS)), ['Gross', 'Klein', 'Haus', 'Neu']);
});

test('sortShopEntries by place puts entries without place last', () => {
    const places = new Map([[1, 'Zollhaus'], [2, 'Aue']]);
    const entries = [shop(1, 'Eins', 'Taverne'), shop(9, 'Ohne', 'Taverne'), shop(2, 'Zwei', 'Taverne')];
    assert.deepEqual(names(sortShopEntries(entries, SHOP_SORT.PLACE, (entry) => places.get(entry.id) ?? null)), ['Zwei', 'Eins', 'Ohne']);
});

test('checks: toggle one shop, toggle all shops without dwellings', () => {
    const entries = [shop(1, 'A', 'Taverne'), household('h1', 'Haus'), shop(2, 'B', 'Taverne')];
    assert.deepEqual(deletableShopIds(entries), [1, 2]);
    const one = toggledShopId(new Set(), 1);
    assert.deepEqual([...one], [1]);
    assert.deepEqual([...toggledShopId(one, 1)], []);
    const all = toggledAllShops(one, entries);
    assert.deepEqual([...all], [1, 2]);
    assert.equal(allShopsChecked(all, entries), true);
    assert.deepEqual([...toggledAllShops(all, entries)], []);
    assert.equal(allShopsChecked(new Set(), [household('h2', 'Haus')]), false);
});
