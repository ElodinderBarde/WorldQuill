import { test } from 'node:test';
import assert from 'node:assert/strict';

import { EMPTY_QUEST_FORM, previousQuestChoices, toQuestForm } from './questForm.js';

test('a stored quest fills the form, missing values become empty fields', () => {
    const form = toQuestForm({
        questID: 3, questName: 'Glocke', priceGold: 20, locationId: 5, previousQuestId: 0,
        startCondition: 'Nach dem Fest', endCondition: null, active: true, status: 'offen',
    });

    assert.equal(form.questname, 'Glocke');
    assert.equal(form.questlocationId, '5');
    assert.equal(form.previousQuestId, null);
    assert.equal(form.startCondition, 'Nach dem Fest');
    assert.equal(form.endCondition, '');
    assert.equal(form.description, '');
    assert.deepEqual(Object.keys(form).sort(), Object.keys(EMPTY_QUEST_FORM).sort());
});

test('a quest cannot be its own previous quest', () => {
    const quests = [{ questID: 1 }, { questID: 2 }];

    assert.deepEqual(previousQuestChoices(quests, 2), [{ questID: 1 }]);
    assert.deepEqual(previousQuestChoices(quests, null), quests);
});
