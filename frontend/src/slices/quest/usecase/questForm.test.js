import { test } from 'node:test';
import assert from 'node:assert/strict';

import { EMPTY_QUEST_FORM, previousQuestChoices, toQuestForm, toQuestRequest } from './questForm.js';

test('a stored quest fills the form, missing values become empty fields', () => {
    const form = toQuestForm({
        questID: 3, questName: 'Glocke', rewardCopper: 2000, rewardItemName: 'Seil', locationId: 5, previousQuestId: 0,
        startCondition: 'Nach dem Fest', endCondition: null, active: true, status: 'offen',
    });

    assert.equal(form.questname, 'Glocke');
    assert.equal(form.rewardMoney, '2000');
    assert.equal(form.rewardItemName, 'Seil');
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

const parsePrice = (text) => (text === 'x' ? { error: 'nicht lesbar' } : { copper: Number(text) * 100 });
const ITEMS = [{ id: 7, name: 'Seil (15 m)' }];

test('toQuestRequest reads the money reward and finds the item by its name', () => {
    const { request } = toQuestRequest({ ...EMPTY_QUEST_FORM, rewardMoney: '3', rewardItemName: 'seil (15 m)' }, parsePrice, ITEMS);
    assert.equal(request.rewardCopper, 300);
    assert.equal(request.rewardItemId, 7);
    assert.equal(request.rewardMoney, undefined);
});

test('toQuestRequest: empty reward = none; errors for unreadable money and unknown item', () => {
    assert.deepEqual([toQuestRequest(EMPTY_QUEST_FORM, parsePrice, ITEMS).request.rewardCopper,
        toQuestRequest(EMPTY_QUEST_FORM, parsePrice, ITEMS).request.rewardItemId], [null, null]);
    assert.match(toQuestRequest({ ...EMPTY_QUEST_FORM, rewardMoney: 'x' }, parsePrice, ITEMS).error, /Belohnung/);
    assert.match(toQuestRequest({ ...EMPTY_QUEST_FORM, rewardItemName: 'Drache' }, parsePrice, ITEMS).error, /Katalog/);
});
