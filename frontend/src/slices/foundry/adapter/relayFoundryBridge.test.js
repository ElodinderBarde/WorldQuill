import test from 'node:test';
import assert from 'node:assert/strict';
import { BRIDGE_STATUS, createRelayFoundryBridge } from './relayFoundryBridge.js';

function fakeSetup(state) {
    const calls = { commands: [], files: [] };
    const gateway = {
        getFoundryStatus: async () => state.current,
        sendFoundryCommand: async (command, args) => { calls.commands.push({ command, args }); return { value: 'pong' }; },
        stageFoundryFile: async (blob, fileName) => { calls.files.push(fileName); return { fileId: 'f1' }; },
    };
    const windowRef = { setInterval: () => 1, clearInterval: () => {} };
    return { bridge: createRelayFoundryBridge({ gateway, windowRef }), calls };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

test('status follows the server: unlinked, offline, connected', async () => {
    const state = { current: { linked: false, online: false } };
    const { bridge } = fakeSetup(state);
    bridge.start();
    await settle();
    assert.equal(bridge.status, BRIDGE_STATUS.UNLINKED);
    state.current = { linked: true, online: false };
    await bridge.refresh();
    assert.equal(bridge.status, BRIDGE_STATUS.OFFLINE);
    state.current = { linked: true, online: true, world: 'Welt' };
    await bridge.refresh();
    assert.equal(bridge.status, BRIDGE_STATUS.CONNECTED);
    assert.equal(bridge.info.world, 'Welt');
    bridge.stop();
    assert.equal(bridge.status, BRIDGE_STATUS.OFF);
});

test('a command without connection fails at once', async () => {
    const { bridge } = fakeSetup({ current: { linked: true, online: false } });
    bridge.start();
    await settle();
    await assert.rejects(bridge.send('ping'));
});

test('a picture goes as file first, the command carries its id', async () => {
    const { bridge, calls } = fakeSetup({ current: { linked: true, online: true } });
    bridge.start();
    await settle();
    const value = await bridge.send('importScene', { scene: { name: 'K' }, picture: { blob: new Blob(['x']), fileName: 'k.webp' } });
    assert.equal(value, 'pong');
    assert.deepEqual(calls.files, ['k.webp']);
    assert.deepEqual(calls.commands[0].args.picture, { fileId: 'f1', fileName: 'k.webp' });
});
