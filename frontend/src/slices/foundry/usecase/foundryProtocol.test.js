import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFoundryUrl } from './foundryProtocol.js';

test('the Foundry address needs http or https', () => {
    assert.deepEqual(parseFoundryUrl(' https://foundry.example.com '), { ok: true, url: 'https://foundry.example.com/' });
    assert.equal(parseFoundryUrl('').ok, false);
    assert.equal(parseFoundryUrl('ftp://x').ok, false);
    assert.equal(parseFoundryUrl('kein url').ok, false);
});
