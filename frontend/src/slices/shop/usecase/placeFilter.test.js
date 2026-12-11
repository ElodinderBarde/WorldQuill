import { test } from 'node:test';
import assert from 'node:assert/strict';

import { allowedLocationIds, NO_VALUE, placesMatching, withFilterChoice } from './placeFilter.js';
import { EMPTY_SHOP_FILTERS, filterShops } from './shopFilter.js';

const place = (id, name, kind, factionName, worldId) => ({ id, name, kind, factionName, worldId });

const PLACES = [
    place(1, 'Hochburg', 'CITY', 'Aurelia', 10),
    place(2, 'Alumia', 'VILLAGE', 'Aurelia', 10),
    place(3, 'Grotte', 'SITE', null, 10),
    place(4, 'Eisenfels', 'CITY', 'Bergbund', 20),
    place(5, 'Schlachtfeld', 'BATTLEMAP', 'Bergbund', 20),
    place(6, 'Irgendwo', 'SITE', null, null),
];

const filtersOf = (values) => ({ ...EMPTY_SHOP_FILTERS, ...values });
const ids = (places) => places.map((entry) => entry.id);

test('each choice narrows the places', () => {
    assert.deepEqual(ids(placesMatching(PLACES, filtersOf({ worldId: '10' }))), [1, 2, 3]);
    assert.deepEqual(ids(placesMatching(PLACES, filtersOf({ worldId: '10', factionName: 'Aurelia' }))), [1, 2]);
    assert.deepEqual(ids(placesMatching(PLACES, filtersOf({ worldId: '10', factionName: 'Aurelia', kind: 'VILLAGE' }))), [2]);
});

test('places without faction or world match the "Ohne ..." choice', () => {
    assert.deepEqual(ids(placesMatching(PLACES, filtersOf({ factionName: NO_VALUE }))), [3, 6]);
    assert.deepEqual(ids(placesMatching(PLACES, filtersOf({ worldId: NO_VALUE }))), [6]);
});

test('changing the world resets only the choices that do not fit the new world', () => {
    const chosen = filtersOf({ worldId: '10', factionName: 'Aurelia', kind: 'CITY', placeId: '1', typeId: '7' });

    assert.deepEqual(withFilterChoice(chosen, 'worldId', '20', PLACES),
        filtersOf({ worldId: '20', factionName: '', kind: 'CITY', placeId: '', typeId: '7' }));
});

test('a child choice that still fits stays', () => {
    const chosen = filtersOf({ factionName: 'Bergbund', kind: 'CITY', placeId: '4' });

    assert.deepEqual(withFilterChoice(chosen, 'worldId', '20', PLACES), filtersOf({ worldId: '20', factionName: 'Bergbund', kind: 'CITY', placeId: '4' }));
    assert.deepEqual(withFilterChoice(chosen, 'worldId', '', PLACES), filtersOf({ factionName: 'Bergbund', kind: 'CITY', placeId: '4' }));
});

test('a reset of a parent resets the children that depend on it in turn', () => {
    const chosen = filtersOf({ worldId: '20', factionName: 'Bergbund', kind: 'BATTLEMAP', placeId: '5' });

    assert.deepEqual(withFilterChoice(chosen, 'factionName', NO_VALUE, PLACES),
        filtersOf({ worldId: '20', factionName: NO_VALUE, kind: '', placeId: '' }));
});

test('choosing the shop type keeps the place choices', () => {
    const chosen = filtersOf({ worldId: '10', placeId: '2' });

    assert.deepEqual(withFilterChoice(chosen, 'typeId', '3', PLACES), filtersOf({ worldId: '10', placeId: '2', typeId: '3' }));
});

test('no place filter allows every location', () => {
    assert.equal(allowedLocationIds(PLACES, EMPTY_SHOP_FILTERS), null);
    assert.deepEqual([...allowedLocationIds(PLACES, filtersOf({ kind: 'CITY' }))], ['1', '4']);
});

const shop = (id, locationId, shopTypeId = 1) => ({ id, locationId, shopTypeId });
const SHOPS = [shop(100, 1), shop(101, 2, 2), shop(102, 5), shop(103, null), shop(104, 99)];

test('shops are filtered by the allowed places and the type', () => {
    assert.deepEqual(ids(filterShops(SHOPS, filtersOf({ worldId: '10' }), PLACES)), [100, 101]);
    assert.deepEqual(ids(filterShops(SHOPS, filtersOf({ kind: 'BATTLEMAP' }), PLACES)), [102]);
    assert.deepEqual(ids(filterShops(SHOPS, filtersOf({ worldId: '10', typeId: '2' }), PLACES)), [101]);
});

test('shops without a place show only while no place filter is set', () => {
    assert.deepEqual(ids(filterShops(SHOPS, EMPTY_SHOP_FILTERS, PLACES)), [100, 101, 102, 103, 104]);
    assert.deepEqual(ids(filterShops(SHOPS, filtersOf({ typeId: '1' }), PLACES)), [100, 102, 103, 104]);
    assert.ok(!ids(filterShops(SHOPS, filtersOf({ worldId: NO_VALUE }), PLACES)).includes(103));
});
