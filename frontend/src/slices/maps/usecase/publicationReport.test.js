import { test } from 'node:test';
import assert from 'node:assert/strict';

import { publicationReportText } from './publicationReport.js';

const report = (values) => ({
    markersCreated: 0, markersUpdated: 0, markersRemoved: 0, shopsCreated: 0, npcsCreated: 0, notes: [], ...values,
});

test('names only what happened', () => {
    assert.equal(publicationReportText(report({ markersCreated: 3, shopsCreated: 1, npcsCreated: 2 })),
        'Ortskarte: 3 Markierungen gesetzt, 1 Shop erstellt, 2 NPCs erstellt.');
});

test('adds the notes of the backend', () => {
    assert.equal(publicationReportText(report({ markersUpdated: 1, notes: ['Hinweis.'] })),
        'Ortskarte: 1 Markierung aktualisiert. Hinweis.');
});

test('is empty without report or change', () => {
    assert.equal(publicationReportText(null), '');
    assert.equal(publicationReportText(report({})), '');
});
