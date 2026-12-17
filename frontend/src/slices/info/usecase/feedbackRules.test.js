import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEEDBACK_PAGE_LABEL, FEEDBACK_PAGE_OPTIONS } from './feedbackRules.js';

test('the page labels stay short: they are the page headings of the TODO list', () => {
    assert.equal(FEEDBACK_PAGE_LABEL.MAP, 'Karte');
    assert.equal(FEEDBACK_PAGE_LABEL.WORLD, 'Welt');
});

test('the page selection explains unclear pages and keeps the order of the labels', () => {
    assert.deepEqual(FEEDBACK_PAGE_OPTIONS.map((option) => option.value), Object.keys(FEEDBACK_PAGE_LABEL));
    assert.equal(FEEDBACK_PAGE_OPTIONS.find((option) => option.value === 'MAP').label, 'Karte (grosse Karte der Ortschaft auf Home)');
    assert.equal(FEEDBACK_PAGE_OPTIONS.find((option) => option.value === 'MAP_MAKER').label, 'Map Maker');
});
