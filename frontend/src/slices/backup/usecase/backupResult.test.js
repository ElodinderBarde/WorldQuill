import { test } from 'node:test';
import assert from 'node:assert/strict';

import { allParts, missingUsedParts, previewHints } from './backupResult.js';

const preview = {
    existingWorlds: 2,
    sameNameWorlds: ['Elodin'],
    parts: [
        { part: 'NOTES', label: 'Weltnotizen', rows: 4, uses: [] },
        { part: 'WORLDS', label: 'Welten', rows: 2, uses: ['NOTES'] },
        { part: 'NPCS', label: 'NPCs', rows: 9, uses: ['WORLDS', 'NOTES', 'SHOPS'] },
    ],
};

test('all parts of the file are chosen at the start', () => {
    assert.deepEqual(allParts(preview), ['NOTES', 'WORLDS', 'NPCS']);
    assert.deepEqual(allParts(null), []);
});

test('a chosen part names the used parts that are not chosen, once each and only parts of the file', () => {
    assert.deepEqual(missingUsedParts(preview, ['WORLDS', 'NPCS']), ['Weltnotizen']);
    assert.deepEqual(missingUsedParts(preview, ['NPCS']), ['Welten', 'Weltnotizen']);
    assert.deepEqual(missingUsedParts(preview, allParts(preview)), []);
});

test('the hints name existing worlds and worlds with the same name', () => {
    const hints = previewHints(preview);
    assert.equal(hints.length, 3);
    assert.match(hints[0], /2 vorhandenen Welten/);
    assert.match(hints[1], /Elodin/);
    assert.equal(previewHints({ existingWorlds: 0, sameNameWorlds: [], parts: [] }).length, 1);
});
