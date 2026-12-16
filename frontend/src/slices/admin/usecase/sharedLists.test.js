import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    ENTRY_ORDER, creatorOptions, filterAdminEntries, sortAdminEntries, sortedByUsername, UNKNOWN_CREATOR,
} from './sharedLists.js';

const item = (id, name, createdBy, createdByName, hidden = false) => ({ entry: { id, name }, createdBy, createdByName, hidden });
const entries = [
    item(1, 'Zopf', null, null),
    item(2, 'Irokese', 7, 'tess', true),
    item(3, 'Glatze', 8, 'Bo'),
];

test('creators sorted by name, unknown last', () => {
    assert.deepEqual(creatorOptions(entries), [
        { value: '8', label: 'Bo' }, { value: '7', label: 'tess' }, { value: UNKNOWN_CREATOR, label: 'Unbekannt (ältere Einträge)' },
    ]);
});

test('filters by creator, unknown creator and hidden', () => {
    assert.deepEqual(filterAdminEntries(entries, { creator: '7' }).map((entry) => entry.entry.id), [2]);
    assert.deepEqual(filterAdminEntries(entries, { creator: UNKNOWN_CREATOR }).map((entry) => entry.entry.id), [1]);
    assert.deepEqual(filterAdminEntries(entries, { onlyHidden: true }).map((entry) => entry.entry.id), [2]);
    assert.deepEqual(filterAdminEntries(entries, { query: 'GLA' }).map((entry) => entry.entry.id), [3]);
});

test('admin entries sort by creator, entries without creator last', () => {
    const entries = [
        { entry: { id: 1, name: 'Zelt' }, createdBy: 2, createdByName: 'bert' },
        { entry: { id: 2, name: 'Axt' }, createdBy: null },
        { entry: { id: 3, name: 'Beil' }, createdBy: 1, createdByName: 'Anna' },
        { entry: { id: 4, name: 'Apfel' }, createdBy: 2, createdByName: 'bert' },
    ];

    assert.deepEqual(sortAdminEntries(entries, ENTRY_ORDER.CREATOR).map((item) => item.entry.id), [3, 4, 1, 2]);
    assert.deepEqual(sortAdminEntries(entries, ENTRY_ORDER.TEXT).map((item) => item.entry.id), [4, 2, 3, 1]);
    assert.equal(sortAdminEntries(entries, ENTRY_ORDER.LIST), entries);
});

test('users sort by name without case', () => {
    assert.deepEqual(sortedByUsername([{ username: 'zora' }, { username: 'Anna' }, { username: 'bert' }]).map((user) => user.username),
        ['Anna', 'bert', 'zora']);
});
