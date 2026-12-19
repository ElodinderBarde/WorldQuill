// RealmQuill Bridge: answers RealmQuill when Foundry runs in a frame of RealmQuill (window.postMessage).
// The protocol is the same as in frontend/src/slices/foundry/usecase/foundryProtocol.js; change both sides together.
/* global Hooks, game */

const MODULE_ID = 'realmquill-bridge';
const PROTOCOL = 'realmquill-foundry';
const PROTOCOL_VERSION = 1;
const MESSAGE = { HELLO: 'hello', READY: 'ready', COMMAND: 'command', RESULT: 'result', EVENT: 'event' };

// Commands of the first version. A new use case = a new entry; the value of the function is the answer.
const COMMANDS = {
    ping: () => 'pong',
    getStatus: () => ({
        world: game.world?.title ?? null,
        user: game.user?.name ?? null,
        isGM: game.user?.isGM ?? false,
        scene: game.scenes?.viewed?.name ?? null,
        usersOnline: game.users?.filter((user) => user.active).length ?? 0,
    }),
};

let realmQuillOrigin = null;

const envelope = (type, payload = {}, requestId = null) => ({ protocol: PROTOCOL, version: PROTOCOL_VERSION, type, requestId, payload });

function allowedOrigins() {
    return String(game.settings.get(MODULE_ID, 'allowedOrigins') ?? '')
        .split(',').map((origin) => origin.trim()).filter((origin) => origin !== '');
}

function postToRealmQuill(data) {
    if (realmQuillOrigin) window.parent.postMessage(data, realmQuillOrigin);
}

async function runCommand({ command, args }, requestId) {
    const handler = COMMANDS[command];
    if (!handler) {
        postToRealmQuill(envelope(MESSAGE.RESULT, { ok: false, error: `Unbekannter Befehl: ${command}` }, requestId));
        return;
    }
    try {
        const value = await handler(args ?? {});
        postToRealmQuill(envelope(MESSAGE.RESULT, { ok: true, value }, requestId));
    } catch (error) {
        postToRealmQuill(envelope(MESSAGE.RESULT, { ok: false, error: error?.message ?? String(error) }, requestId));
    }
}

function onMessage(event) {
    const data = event.data;
    if (event.source !== window.parent || data?.protocol !== PROTOCOL || data.version !== PROTOCOL_VERSION) return;
    // Only a RealmQuill from the list in the module settings may control this Foundry.
    if (!allowedOrigins().includes(event.origin)) return;
    if (data.type === MESSAGE.HELLO) {
        realmQuillOrigin = event.origin;
        postToRealmQuill(envelope(MESSAGE.READY, {
            foundryVersion: game.version,
            world: game.world?.title ?? null,
            user: game.user?.name ?? null,
            moduleVersion: game.modules.get(MODULE_ID)?.version ?? null,
        }));
    } else if (data.type === MESSAGE.COMMAND && event.origin === realmQuillOrigin) {
        runCommand(data.payload ?? {}, data.requestId);
    }
}

Hooks.once('init', () => {
    game.settings.register(MODULE_ID, 'allowedOrigins', {
        name: 'Erlaubte RealmQuill-Adressen',
        hint: 'Adressen, die Foundry steuern dürfen, durch Komma getrennt. Beispiel: https://realmquill.com, http://localhost:5173',
        scope: 'world',
        config: true,
        type: String,
        default: 'https://realmquill.com, http://localhost:5173',
    });
});

Hooks.once('ready', () => {
    // Outside a frame there is no RealmQuill to answer.
    if (window.parent === window) return;
    window.addEventListener('message', onMessage);
    Hooks.on('canvasReady', (canvas) => postToRealmQuill(envelope(MESSAGE.EVENT, { event: 'sceneChanged', data: { scene: canvas.scene?.name ?? null } })));
});
