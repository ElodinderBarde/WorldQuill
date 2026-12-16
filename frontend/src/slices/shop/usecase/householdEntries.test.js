import { test } from 'node:test';
import assert from 'node:assert/strict';

import { toHouseholdEntry, visibleHouseholds } from './householdEntries.js';

const households = [toHouseholdEntry({ markerId: 3, label: 'Wohnhaus Familie Zell', locationId: 7, residents: [] }),
    toHouseholdEntry({ markerId: 4, label: '', locationId: null })];

test('a dwelling becomes an entry with own id and type', () => {
    assert.equal(households[0].id, 'h3');
    assert.equal(households[1].name, 'Wohnhaus');
    assert.deepEqual(households[1].residents, []);
});

test('dwellings follow the group and place filters, never a shop type filter', () => {
    assert.equal(visibleHouseholds(households, { groupId: '' }, null).length, 2);
    assert.equal(visibleHouseholds(households, { groupId: 'wohnen' }, new Set(['7'])).length, 1);
    assert.equal(visibleHouseholds(households, { groupId: 'handwerk' }, null).length, 0);
    assert.equal(visibleHouseholds(households, { typeId: '2' }, null).length, 0);
});
