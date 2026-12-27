import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRENCY_MODE, formatCopper, parseCopper, exampleOf, inputUnits } from './coins.js';

const CROWNS = [{ code: 'HE', name: 'Heller', copper: 1 }, { code: 'KR', name: 'Krone', copper: 100 }];
const ONLY_CROWN = [{ code: 'KR', name: 'Krone', copper: 100 }];

test('formatCopper: coins and gold only as before', () => {
    assert.equal(formatCopper(205), '2 GM 5 KM');
    assert.equal(formatCopper(250, CURRENCY_MODE.GOLD_ONLY), '2,5 GM');
    assert.equal(formatCopper(null), '–');
    assert.equal(formatCopper(0), '0 GM');
});

test('formatCopper: own units from the largest down', () => {
    assert.equal(formatCopper(205, CURRENCY_MODE.CUSTOM, CROWNS), '2 KR 5 HE');
    assert.equal(formatCopper(0, CURRENCY_MODE.CUSTOM, CROWNS), '0 HE');
});

test('formatCopper: a rest below the smallest own unit becomes a decimal', () => {
    assert.equal(formatCopper(205, CURRENCY_MODE.CUSTOM, ONLY_CROWN), '2,05 KR');
    assert.equal(formatCopper(5, CURRENCY_MODE.CUSTOM, ONLY_CROWN), '0,05 KR');
});

test('formatCopper: CUSTOM without units shows coins', () => {
    assert.equal(formatCopper(205, CURRENCY_MODE.CUSTOM, []), '2 GM 5 KM');
});

test('parseCopper: coins, gold only and errors', () => {
    assert.deepEqual(parseCopper('2 GM 5 SM'), { copper: 250 });
    assert.deepEqual(parseCopper('2,5'), { copper: 250 });
    assert.deepEqual(parseCopper('0,05', CURRENCY_MODE.GOLD_ONLY), { copper: 5 });
    assert.ok(parseCopper('3 SM', CURRENCY_MODE.GOLD_ONLY).error.includes('nur Goldpreise'));
    assert.ok(parseCopper('0,001').error);
});

test('parseCopper: own units, case ignored, number without unit = largest unit', () => {
    assert.deepEqual(parseCopper('2 kr 5 he', CURRENCY_MODE.CUSTOM, CROWNS), { copper: 205 });
    assert.deepEqual(parseCopper('3', CURRENCY_MODE.CUSTOM, CROWNS), { copper: 300 });
    assert.deepEqual(parseCopper('1,5 KR', CURRENCY_MODE.CUSTOM, CROWNS), { copper: 150 });
    assert.ok(parseCopper('2 GM', CURRENCY_MODE.CUSTOM, CROWNS).error.includes('Erlaubt: KR, HE'));
    assert.ok(parseCopper('0,5 HE', CURRENCY_MODE.CUSTOM, CROWNS).error.includes('feiner'));
});

test('parseCopper: codes with umlauts', () => {
    assert.deepEqual(parseCopper('4 Ö', CURRENCY_MODE.CUSTOM, [{ code: 'Ö', name: 'Öre', copper: 2 }]), { copper: 8 });
});

test('exampleOf and inputUnits', () => {
    assert.equal(exampleOf(inputUnits(CURRENCY_MODE.CUSTOM, CROWNS)), '2 KR 5 HE');
    assert.equal(exampleOf(inputUnits(CURRENCY_MODE.GOLD_ONLY, [])), '2 GM');
});
