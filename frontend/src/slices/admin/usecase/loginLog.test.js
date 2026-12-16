import { test } from 'node:test';
import assert from 'node:assert/strict';

import { FAILURE_WARNING_THRESHOLD, browserName, loginWarning, outcomeLabel } from './loginLog.js';

test('the browser name comes from the User-Agent', () => {
    assert.equal(browserName('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0'), 'Edge');
    assert.equal(browserName('Mozilla/5.0 (X11; Linux) Gecko/20100101 Firefox/133.0'), 'Firefox');
    assert.equal(browserName('Mozilla/5.0 AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15'), 'Safari');
    assert.equal(browserName('curl/8.4'), 'Anderer');
    assert.equal(browserName(null), '');
});

test('the warning names many failures and the locked names', () => {
    assert.equal(loginWarning({ failuresLastDay: 2, lockedNames: [] }), null);
    assert.equal(loginWarning({ failuresLastDay: FAILURE_WARNING_THRESHOLD, lockedNames: ['aria'] }),
        `${FAILURE_WARNING_THRESHOLD} fehlgeschlagene Anmeldungen in den letzten 24 Stunden. Gesperrt: aria.`);
    assert.equal(outcomeLabel('LOCKED'), 'Gesperrt');
});
