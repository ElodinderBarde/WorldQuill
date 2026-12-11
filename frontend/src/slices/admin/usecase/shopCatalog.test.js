import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    addablePositions, filterShopTypes, findPositionByName, isInUse, positionsOf, shopTypeCountByPosition, stampKey, usageText,
} from './shopCatalog.js';

const positions = [{ id: 10, name: 'Wirt' }, { id: 11, name: 'Wächter' }, { id: 12, name: 'Koch' }];
const tavern = { id: 1, name: 'Taverne', positionIds: [10, 12], shopCount: 3, ruleCount: 1 };
const shipping = { id: 2, name: 'Schiffahrt ', positionIds: [], shopCount: 0, ruleCount: 0 };
const herbs = { id: 3, name: 'Kräuterhaus', positionIds: [11], shopCount: 0, ruleCount: 2 };
const shopTypes = [herbs, shipping, tavern];

test('filters by name part and without position', () => {
    assert.deepEqual(filterShopTypes(shopTypes, { query: ' KRÄU' }).map((type) => type.id), [3]);
    assert.deepEqual(filterShopTypes(shopTypes, { withoutPosition: true }).map((type) => type.id), [2]);
    assert.deepEqual(filterShopTypes(shopTypes, { query: 'e', withoutPosition: true }).map((type) => type.id), []);
    assert.equal(filterShopTypes(shopTypes).length, 3);
});

test('linked and addable positions are sorted by name', () => {
    assert.deepEqual(positionsOf(tavern, positions).map((position) => position.name), ['Koch', 'Wirt']);
    assert.deepEqual(addablePositions(tavern, positions).map((position) => position.name), ['Wächter']);
    assert.deepEqual(positionsOf(null, positions), []);
});

test('finds a position by name without case and accents', () => {
    assert.equal(findPositionByName(positions, ' wachter ')?.id, 11);
    assert.equal(findPositionByName(positions, 'Bader'), undefined);
    assert.equal(findPositionByName(positions, '  '), undefined);
});

test('counts the shop types per position', () => {
    const counts = shopTypeCountByPosition(shopTypes);
    assert.equal(counts.get(10), 1);
    assert.equal(counts.get(11), 1);
    assert.equal(counts.get(99), undefined);
});

test('usage text and in use', () => {
    assert.equal(usageText(tavern), '3 Läden · 1 Regel');
    assert.equal(usageText(herbs), '2 Regeln');
    assert.equal(usageText(shipping), 'unbenutzt');
    assert.equal(isInUse(herbs), true);
    assert.equal(isInUse(shipping), false);
});

test('stamp key like ShopTypeMatch.key in the backend', () => {
    assert.equal(stampKey('Einkauf (Diverses)'), 'einkauf_diverses');
    assert.equal(stampKey('Kräuterhaus'), 'kraeuterhaus');
    assert.equal(stampKey('Schiffahrt '), 'schiffahrt');
    assert.equal(stampKey('Rüstungsschmied'), 'ruestungsschmied');
});
