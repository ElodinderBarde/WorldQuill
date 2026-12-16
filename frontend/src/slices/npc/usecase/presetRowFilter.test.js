import { test } from 'node:test';
import assert from 'node:assert/strict';

import { filterPresetRows } from './presetRowFilter.js';

const rows = [{ id: 1, description: 'Hinkt leicht' }, { id: 2, description: 'Riecht nach Rauch' }];
const search = (text) => filterPresetRows({ rows, filterKeys: ['description'], columns: ['otherDescription'], title: 'x', search: text });

test('the preset search reads the stored text of an entry', () => {
    assert.deepEqual(search('rauch').map((row) => row.id), [2]);
    assert.equal(search('').length, 2);
    assert.equal(search('undefined').length, 0);
});
