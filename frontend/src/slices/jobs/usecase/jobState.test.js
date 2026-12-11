import { test } from 'node:test';
import assert from 'node:assert/strict';

import { isActiveJob, jobProgressShare, jobProgressText } from './jobState.js';

const job = (values) => ({ status: 'RUNNING', progressDone: 0, progressTotal: 0, queuePosition: null, ...values });

test('a waiting job names its place in the queue', () => {
    assert.equal(jobProgressText(job({ status: 'QUEUED', queuePosition: 3 }), 'Gebäude'), 'Wartet, Platz 3 in der Warteschlange.');
    assert.equal(jobProgressText(job({ status: 'QUEUED', queuePosition: 1 }), 'Gebäude'), 'Startet gleich.');
});

test('a running job counts its work', () => {
    assert.equal(jobProgressText(job({ progressDone: 20, progressTotal: 45 }), 'Gebäude'), '20 von 45 Gebäude erledigt.');
    assert.equal(jobProgressText(job({}), 'Gebäude'), 'Läuft.');
});

test('a failed job shows the message of the backend', () => {
    assert.equal(jobProgressText(job({ status: 'FAILED', errorMessage: 'Die Karte ist nicht live.' }), 'Gebäude'),
        'Fehlgeschlagen: Die Karte ist nicht live.');
});

test('only waiting and running jobs are active', () => {
    assert.equal(isActiveJob(job({ status: 'QUEUED' })), true);
    assert.equal(isActiveJob(job({ status: 'DONE' })), false);
    assert.equal(isActiveJob(null), false);
});

test('the share needs a total', () => {
    assert.equal(jobProgressShare(job({ progressDone: 5, progressTotal: 20 })), 0.25);
    assert.equal(jobProgressShare(job({})), null);
});
