import { test } from 'node:test';
import assert from 'node:assert/strict';

import { filterStatistics, ONLY_TESTERS, statisticsTotal } from './userStatistics.js';

const rows = [
    { userId: 1, username: 'admin', role: 'ADMIN', counts: { NPCS: 3, NOTES: 1 } },
    { userId: 2, username: 'tess', role: 'TESTER', counts: { NPCS: 12, NPCS_FROM_GENERATOR: 9 } },
];

test('filters testers and one user', () => {
    assert.deepEqual(filterStatistics(rows, ONLY_TESTERS).map((row) => row.username), ['tess']);
    assert.deepEqual(filterStatistics(rows, '1').map((row) => row.username), ['admin']);
});

test('sums every column, missing counts as 0', () => {
    const total = statisticsTotal(rows);
    assert.equal(total.NPCS, 15);
    assert.equal(total.NPCS_FROM_GENERATOR, 9);
    assert.equal(total.QUESTS, 0);
});
