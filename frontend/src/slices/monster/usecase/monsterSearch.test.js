import { test } from 'node:test';
import assert from 'node:assert/strict';

import { matchesMonsterSearch } from './monsterSearch.js';

const dragon = { name: 'Roter Drache', keyword: 'Drache, Feuer' };
const owlbear = { name: 'Eulenbär', keyword: 'Monstrosität' };

test('every word must appear in name or keywords, capitals and accents do not count', () => {
    assert.equal(matchesMonsterSearch(dragon, 'drache rot'), true);
    assert.equal(matchesMonsterSearch(dragon, 'feuer'), true);
    assert.equal(matchesMonsterSearch(owlbear, 'eulenbar'), true);
    assert.equal(matchesMonsterSearch(owlbear, 'eule drache'), false);
});

test('an empty search fits every monster', () => {
    assert.equal(matchesMonsterSearch(dragon, '  '), true);
    assert.equal(matchesMonsterSearch({}, ''), true);
});
