import { test } from 'node:test';
import assert from 'node:assert/strict';

import { confirmsRemoval, removedEntriesText, worldRemovalQuestion } from './worldRemoval.js';

const preview = (counts = {}) => ({
    worldId: 4, worldName: 'Aurelia', places: 0, factions: 0, clans: 0, npcs: 0, shops: 0, quests: 0, markers: 0, ...counts,
});

test('the text names only the kinds with entries', () => {
    assert.equal(removedEntriesText(preview({ places: 12, npcs: 340 })), '12 Orte, 340 NPCs');
    assert.equal(removedEntriesText(preview()), null);
});

test('the question names the world, the entries and what stays', () => {
    const question = worldRemovalQuestion(preview({ quests: 3 }));
    assert.match(question, /Welt "Aurelia" endgültig löschen\?/);
    assert.match(question, /Gelöscht werden: 3 Quests\./);
    assert.match(question, /Es bleiben: dein Konto/);
    assert.match(worldRemovalQuestion(preview()), /noch keine Einträge/);
});

test('only the exact name of the world confirms the delete', () => {
    assert.equal(confirmsRemoval(' Aurelia ', 'Aurelia'), true);
    assert.equal(confirmsRemoval('aurelia', 'Aurelia'), false);
    assert.equal(confirmsRemoval(null, 'Aurelia'), false);
});
