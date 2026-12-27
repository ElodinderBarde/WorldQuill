import test from 'node:test';
import assert from 'node:assert/strict';
import { currencyExample, currencyOfWorld, validateUnits } from './currencyMode.js';

test('validateUnits: cleans and orders from the largest value down', () => {
    assert.deepEqual(validateUnits([{ code: ' he ', name: 'Heller', copper: '1' }, { code: 'KR', name: 'Krone', copper: 100 }]),
        { units: [{ code: 'KR', name: 'Krone', copper: 100 }, { code: 'he', name: 'Heller', copper: 1 }] });
});

test('validateUnits: rejects empty, wrong and double units', () => {
    assert.ok(validateUnits([]).error);
    assert.ok(validateUnits([{ code: 'K1', name: 'Krone', copper: 1 }]).error);
    assert.ok(validateUnits([{ code: 'KR', name: 'Krone', copper: 0.5 }]).error);
    assert.ok(validateUnits([{ code: 'KR', name: 'Krone', copper: 1 }, { code: 'kr', name: 'K', copper: 2 }]).error);
    assert.ok(validateUnits([{ code: 'KR', name: 'Krone', copper: 1 }, { code: 'TA', name: 'Taler', copper: 1 }]).error);
});

test('currencyOfWorld and currencyExample', () => {
    const worlds = [{ id: 1, currencyMode: 'CUSTOM', currencyUnits: [{ code: 'KR', name: 'Krone', copper: 100 }] }];
    const currency = currencyOfWorld(worlds, 1);
    assert.equal(currencyExample(currency), 'z. B. 2 KR');
    assert.deepEqual(currencyOfWorld(worlds, 2), { mode: 'COINS', units: [] });
    assert.equal(currencyExample({ mode: 'CUSTOM', units: [] }), 'z. B. 2 GM 5 SM');
});
