import test from 'node:test';
import assert from 'node:assert/strict';
import { MESSAGE, envelope, isProtocolMessage, parseAllowedOrigins } from '../scripts/protocol.js';
import { partyTokenPositions } from '../scripts/placement.js';

test('allowed origins: list of origins, invalid entries drop out', () => {
    assert.deepEqual(parseAllowedOrigins('https://realmquill.com/, http://localhost:5173, ftp://x, kaputt, '),
        ['https://realmquill.com', 'http://localhost:5173']);
    assert.deepEqual(parseAllowedOrigins(undefined), []);
});

test('protocol messages need protocol, version and a known type', () => {
    assert.ok(isProtocolMessage(envelope(MESSAGE.HELLO)));
    assert.ok(!isProtocolMessage({ ...envelope(MESSAGE.HELLO), version: 2 }));
    assert.ok(!isProtocolMessage({ ...envelope(MESSAGE.HELLO), type: 'x' }));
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
