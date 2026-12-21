import { test } from 'node:test';
import assert from 'node:assert/strict';

import { canCreateClan, emptyClanCreateForm, toClanEntryRequest } from './clanCreate.js';

test('the empty form starts in the active world', () => {
    assert.deepEqual(emptyClanCreateForm(4), { name: '', worldId: 4, isFamilyClan: false });
    assert.equal(emptyClanCreateForm(undefined).worldId, null);
});

test('a clan needs a name and a world', () => {
    assert.equal(canCreateClan({ name: '  ', worldId: 4 }), false);
    assert.equal(canCreateClan({ name: 'Haus Dorn', worldId: null }), false);
    assert.equal(canCreateClan({ name: 'Haus Dorn', worldId: 4 }), true);
});

test('the request creates a clan without place with the trimmed name', () => {
    assert.deepEqual(toClanEntryRequest({ name: ' Haus Dorn ', worldId: 4, isFamilyClan: true }), {
        type: 'CLAN', name: 'Haus Dorn', parentType: null, parentId: null, kind: null, siteType: null,
    });
});
