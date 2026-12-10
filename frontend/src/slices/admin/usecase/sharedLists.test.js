import { test } from 'node:test';
import assert from 'node:assert/strict';

import { creatorOptions, filterAdminEntries, UNKNOWN_CREATOR } from './sharedLists.js';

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
