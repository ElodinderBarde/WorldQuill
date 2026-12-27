import test from 'node:test';
import assert from 'node:assert/strict';
import { coinCount, formatPurse, formatValue, hiddenDndCoins, isSamePurse, purseCoins, toPurse, withCoinCount } from './purse.js';

const CUSTOM = { mode: 'CUSTOM', units: [{ code: 'HE', name: 'Heller', copper: 1 }, { code: 'KR', name: 'Krone', copper: 100 }] };
const COINS = { mode: 'COINS', units: [] };

test('purseCoins: D&D coins or own units from the largest down', () => {
    assert.deepEqual(purseCoins(COINS).map((coin) => coin.label), ['PM', 'GM', 'EM', 'SM', 'KM']);
    assert.deepEqual(purseCoins(CUSTOM).map((coin) => coin.label), ['KR', 'HE']);
});

test('withCoinCount writes own units into custom, D&D coins into their field', () => {
    const [crown] = purseCoins(CUSTOM);
    const gold = purseCoins(COINS)[1];
    const purse = withCoinCount(withCoinCount({}, crown, '3'), gold, 2);
    assert.equal(coinCount(purse, crown), 3);
    assert.equal(purse.gold, 2);
    assert.deepEqual(purse.custom, { KR: 3 });
});

test('formatValue and formatPurse in the currency of the world', () => {
    const purse = { gold: 1, silver: 5, custom: { KR: 2, HE: 5 } };
    assert.equal(formatValue(purse, COINS), '1,5 GM');
    assert.equal(formatValue(purse, CUSTOM), '2 KR 5 HE');
    assert.equal(formatPurse(purse, CUSTOM), '2 KR 5 HE');
    assert.equal(formatPurse({}, CUSTOM), '-');
});

test('hiddenDndCoins names the D&D coins only in a world with own currency', () => {
    assert.equal(hiddenDndCoins({ gold: 3 }, CUSTOM), '3 GM');
    assert.equal(hiddenDndCoins({ gold: 3 }, COINS), '');
});

test('toPurse drops empty own units; isSamePurse compares the cleaned purses', () => {
    assert.deepEqual(toPurse({ custom: { KR: 0, HE: '4' } }).custom, { HE: 4 });
    assert.ok(isSamePurse({ gold: 0, custom: {} }, {}));
});
