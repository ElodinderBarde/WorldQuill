import test from 'node:test';
import assert from 'node:assert/strict';
import { BRIDGE_STATUS, createPostMessageFoundryBridge } from './postMessageFoundryBridge.js';
import { COMMAND, MESSAGE, message } from '../usecase/foundryProtocol.js';

const ORIGIN = 'http://localhost:30000';

/** Window with manual timers; the frame records what it receives. */
function fakeSetup() {
    const handlers = new Set();
    const timers = new Map();
    let nextTimer = 1;
    const frame = { sent: [], postMessage(data, origin) { this.sent.push({ data, origin }); } };
    const windowRef = {
        addEventListener: (type, handler) => handlers.add(handler),
        removeEventListener: (type, handler) => handlers.delete(handler),
        setInterval: (fn) => { timers.set(nextTimer, fn); return nextTimer++; },
        clearInterval: (id) => timers.delete(id),
        setTimeout: (fn) => { timers.set(nextTimer, fn); return nextTimer++; },
        clearTimeout: (id) => timers.delete(id),
    };
    const tick = () => [...timers.values()].forEach((fn) => fn());
    const receive = (data, origin = ORIGIN, source = frame) => handlers.forEach((handler) => handler({ data, origin, source }));
    const bridge = createPostMessageFoundryBridge({ getFrameWindow: () => frame, origin: ORIGIN, windowRef });
    return { bridge, frame, tick, receive };
}

test('the handshake connects and a command gets its answer', async () => {
    const { bridge, frame, tick, receive } = fakeSetup();
    bridge.connect();
    tick();
    assert.equal(frame.sent[0].data.type, MESSAGE.HELLO);
    assert.equal(frame.sent[0].origin, ORIGIN);
    receive(message(MESSAGE.READY, { moduleVersion: '0.1.0' }));
    assert.equal(bridge.status, BRIDGE_STATUS.CONNECTED);

    const answer = bridge.send(COMMAND.PING);
    const request = frame.sent.at(-1).data;
    assert.equal(request.payload.command, COMMAND.PING);
    receive(message(MESSAGE.RESULT, { ok: true, value: 'pong' }, request.requestId));
    assert.equal(await answer, 'pong');
});

test('a READY without hello (after the login) connects as well', () => {
    const { bridge, receive } = fakeSetup();
    bridge.connect();
    receive(message(MESSAGE.READY, { moduleVersion: '0.3.0' }));
    assert.equal(bridge.status, BRIDGE_STATUS.CONNECTED);
});

test('messages of another origin do not count', () => {
    const { bridge, receive } = fakeSetup();
    bridge.connect();
    receive(message(MESSAGE.READY), 'http://evil.example');
    assert.equal(bridge.status, BRIDGE_STATUS.LOADING);
});

test('without an answer of the module the status is module missing', async () => {
    const { bridge, tick } = fakeSetup();
    bridge.connect();
    for (let i = 0; i < 46; i += 1) tick();
    assert.equal(bridge.status, BRIDGE_STATUS.MODULE_MISSING);
    await assert.rejects(bridge.send(COMMAND.PING));
});
