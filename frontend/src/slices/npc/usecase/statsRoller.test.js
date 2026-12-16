import { test } from 'node:test';
import assert from 'node:assert/strict';

import { RANDOM_STATS_MAX_TOTAL, RANDOM_STATS_MIN_VALUE, rollAbilityScores } from './statsRoller.js';

test('new ability scores: six values above the minimum, within the total of the create page', () => {
    const scores = rollAbilityScores();
    const values = Object.values(scores);

    assert.deepEqual(Object.keys(scores).toSorted(),
        ['charisma', 'constitution', 'dexterity', 'intelligence', 'strength', 'wisdom']);
    assert.ok(values.every((value) => value > RANDOM_STATS_MIN_VALUE));
    assert.ok(values.reduce((total, value) => total + value, 0) <= RANDOM_STATS_MAX_TOTAL);
});
