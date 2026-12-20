import { test } from 'node:test';
import assert from 'node:assert/strict';
// Like ApiError of apiClient (that module needs Vite).
const apiError = (message, status) => Object.assign(new Error(message), { status });

import { PresetEntryError, npcSaveFailureMessage, reasonOf } from './npcSaveError.js';

test('the message of the backend reaches the user', () => {
    const err = apiError('Der Vorname Aria gehört zur Rasse Elf, nicht zu Mensch.', 400);
    assert.equal(npcSaveFailureMessage(err), 'Der NPC wurde nicht erstellt.\nDer Vorname Aria gehört zur Rasse Elf, nicht zu Mensch.');
});

test('network, timeout and server errors get a text for the user', () => {
    assert.match(reasonOf(new TypeError('Failed to fetch')), /Keine Verbindung/);
    assert.match(reasonOf(Object.assign(new Error('x'), { name: 'AbortError' })), /antwortet nicht/);
    assert.match(reasonOf(apiError('Ein unerwarteter Fehler', 500)), /Fehler auf dem Server/);
});

test('an error of a list entry names the entry', () => {
    const err = new PresetEntryError('Aria', apiError('Die Datenbank lehnt die Änderung ab.', 409));
    assert.equal(reasonOf(err), 'Der Eintrag „Aria“ konnte nicht angelegt werden: Die Datenbank lehnt die Änderung ab.');
});
