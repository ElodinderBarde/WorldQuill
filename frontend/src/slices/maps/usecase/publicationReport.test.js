import { test } from 'node:test';
import assert from 'node:assert/strict';

import { initialPublication, publicationReportText, publicationRequest } from './publicationReport.js';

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

test('names the new families', () => {
    assert.equal(publicationReportText(report({ householdsCreated: 4, npcsCreated: 15 })),
        'Ortskarte: 4 Familien angesiedelt, 15 NPCs erstellt.');
});

test('the dialog starts with the population of the generator', () => {
    assert.equal(initialPublication({ population: 240 }).population, 240);
    assert.equal(initialPublication({}).population, null);
    assert.equal(initialPublication(null).markers, true);
});

test('the item presets of the generator check shops and stock', () => {
    assert.deepEqual([initialPublication({ stockShops: true }).shops, initialPublication({ stockShops: true }).stock], [true, true]);
    assert.deepEqual([initialPublication({ stockShops: false }).shops, initialPublication({}).stock], [false, false]);
});

test('the population goes to the backend only with NPCs and as a positive whole number', () => {
    assert.equal(publicationRequest({ markers: true, shops: true, npcs: true, population: 80 }).population, 80);
    assert.equal(publicationRequest({ markers: true, shops: true, npcs: false, population: 80 }).population, null);
    assert.equal(publicationRequest({ markers: true, shops: true, npcs: true, population: 0 }).population, null);
    assert.equal(publicationRequest({ markers: true, shops: true, npcs: true, population: 2.5 }).population, null);
});

test('is empty without report or change', () => {
    assert.equal(publicationReportText(null), '');
    assert.equal(publicationReportText(report({})), '');
});
