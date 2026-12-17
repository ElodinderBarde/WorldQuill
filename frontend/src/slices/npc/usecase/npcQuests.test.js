import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addableQuests } from './npcQuests.js';

test('only quests without the NPC can be added, sorted by name', () => {
    const quests = [
        { questID: 1, questName: 'Zollstreit' },
        { questID: 2, questName: 'ärger im Hafen' },
        { questID: 3, questName: 'Brückenzoll' },
    ];
    const links = [{ questNpcId: 7, questId: 3 }];

    assert.deepEqual(addableQuests(quests, links).map((quest) => quest.questID), [2, 1]);
});
