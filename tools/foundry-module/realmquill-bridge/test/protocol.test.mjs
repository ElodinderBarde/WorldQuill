import test from 'node:test';
import assert from 'node:assert/strict';
import { createSseParser, normalizeRealmQuillUrl, reconnectDelayMs } from '../scripts/protocol.js';
import { partyTokenPositions } from '../scripts/placement.js';

test('RealmQuill address: origin, https by default, invalid is null', () => {
    assert.equal(normalizeRealmQuillUrl('realmquill.com/'), 'https://realmquill.com');
    assert.equal(normalizeRealmQuillUrl(' http://localhost:5173/x '), 'http://localhost:5173');
    assert.equal(normalizeRealmQuillUrl('ftp://x'), null);
    assert.equal(normalizeRealmQuillUrl(''), null);
});

test('SSE parser: events over pieces, comments skipped', () => {
    const events = [];
    const parser = createSseParser((event) => events.push(event));
    parser.push('event:ready\ndata:{"ok":true}\n\n: ping\n\nevent:comm');
    parser.push('and\ndata:{"requestId":"a",\ndata:"command":"ping"}\n\n');
    assert.deepEqual(events, [
        { event: 'ready', data: '{"ok":true}' },
        { event: 'command', data: '{"requestId":"a",\n"command":"ping"}' },
    ]);
});

test('reconnect waits longer each time, at most 30 s', () => {
    assert.equal(reconnectDelayMs(0), 2000);
    assert.equal(reconnectDelayMs(2), 8000);
    assert.equal(reconnectDelayMs(10), 30000);
});

test('party tokens stand in a row in the middle, on the grid, without taken cells', () => {
    const positions = partyTokenPositions({ width: 1000, height: 600, gridSize: 100 }, 3, new Set(['400,300']));
    assert.deepEqual(positions, [{ x: 300, y: 300 }, { x: 500, y: 300 }, { x: 600, y: 300 }]);
});

test('a narrow scene puts the rest of the tokens into the next rows', () => {
    const positions = partyTokenPositions({ width: 200, height: 400, gridSize: 100 }, 4);
    assert.equal(positions.length, 4);
    assert.deepEqual(positions.at(-1), { x: 100, y: 300 });
});
