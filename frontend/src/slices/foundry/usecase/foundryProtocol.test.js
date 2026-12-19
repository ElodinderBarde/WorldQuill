import test from 'node:test';
import assert from 'node:assert/strict';
import { MESSAGE, PROTOCOL_VERSION, isProtocolMessage, message, mixedContentWarning, parseFoundryUrl } from './foundryProtocol.js';

test('an envelope of this side is a protocol message, other data is not', () => {
    assert.ok(isProtocolMessage(message(MESSAGE.HELLO)));
    assert.ok(!isProtocolMessage({ ...message(MESSAGE.HELLO), version: PROTOCOL_VERSION + 1 }));
    assert.ok(!isProtocolMessage({ ...message(MESSAGE.HELLO), type: 'unknown' }));
    assert.ok(!isProtocolMessage('hello'));
    assert.ok(!isProtocolMessage(null));
});

test('the Foundry address needs http or https and gives its origin', () => {
    assert.deepEqual(parseFoundryUrl(' http://localhost:30000/game '), { ok: true, url: 'http://localhost:30000/game', origin: 'http://localhost:30000' });
    assert.equal(parseFoundryUrl('').ok, false);
    assert.equal(parseFoundryUrl('localhost:30000').ok, false);
    assert.equal(parseFoundryUrl('ftp://host').ok, false);
});

test('a page on https warns about a Foundry on http', () => {
    assert.ok(mixedContentWarning('https:', 'http://localhost:30000/'));
    assert.equal(mixedContentWarning('https:', 'https://foundry.example/'), null);
    assert.equal(mixedContentWarning('http:', 'http://localhost:30000/'), null);
});
