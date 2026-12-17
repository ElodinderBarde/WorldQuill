import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lastRequestText } from './activeUsers.js';

const NOW = Date.parse('2026-12-17T14:00:00Z');

test('a request in the last minute is "gerade eben"', () => {
    assert.equal(lastRequestText('2026-12-17T13:59:30Z', NOW), 'gerade eben');
});

test('older requests show whole minutes', () => {
    assert.equal(lastRequestText('2026-12-17T13:58:59Z', NOW), 'vor 1 Min.');
    assert.equal(lastRequestText('2026-12-17T13:46:00Z', NOW), 'vor 14 Min.');
});
