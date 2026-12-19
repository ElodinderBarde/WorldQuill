// RealmQuill Bridge: answers RealmQuill when Foundry runs in a frame of RealmQuill, and imports RealmQuill exports.
/* global Hooks, game, ui */
import { COMMANDS } from './commands.js';
import { addImportButton } from './fileImport.js';
import { MESSAGE, MODULE_ID, envelope, isProtocolMessage, parseAllowedOrigins, resultError, resultOk } from './protocol.js';

const DEFAULT_ORIGINS = 'https://realmquill.com, http://localhost:5173';

let realmQuillOrigin = null;

function postToRealmQuill(data) {
    if (realmQuillOrigin) window.parent.postMessage(data, realmQuillOrigin);
}

async function runCommand({ command, args }, requestId) {
    const handler = COMMANDS[command];
    let result;
    if (!handler) {
        result = resultError(game.i18n.format('REALMQUILL.Error.UnknownCommand', { command }));
    } else {
        try {
            result = resultOk(await handler(args ?? {}));
        } catch (error) {
            result = resultError(error?.message ?? String(error));
        }
    }
    postToRealmQuill(envelope(MESSAGE.RESULT, result, requestId));
}

function onMessage(event) {
    const { data } = event;
    if (event.source !== window.parent || !isProtocolMessage(data)) return;
    // Only a RealmQuill from the list in the module settings may control this Foundry.
    if (!parseAllowedOrigins(game.settings.get(MODULE_ID, 'allowedOrigins')).includes(event.origin)) return;
    if (data.type === MESSAGE.HELLO) {
        const first = realmQuillOrigin === null;
        realmQuillOrigin = event.origin;
        postToRealmQuill(envelope(MESSAGE.READY, {
            foundryVersion: game.version,
            world: game.world?.title ?? null,
            user: game.user?.name ?? null,
            isGM: game.user.isGM,
            moduleVersion: game.modules.get(MODULE_ID)?.version ?? null,
        }));
        if (first) ui.notifications.info(game.i18n.format('REALMQUILL.Connected', { origin: event.origin }));
    } else if (data.type === MESSAGE.COMMAND && event.origin === realmQuillOrigin) {
        runCommand(data.payload ?? {}, data.requestId);
    }
}

Hooks.once('init', () => {
    game.settings.register(MODULE_ID, 'allowedOrigins', {
        name: 'REALMQUILL.Settings.Origins.Name',
        hint: 'REALMQUILL.Settings.Origins.Hint',
        scope: 'world',
        config: true,
        type: String,
        default: DEFAULT_ORIGINS,
    });
});

Hooks.on('renderSceneDirectory', addImportButton);

Hooks.once('ready', () => {
    // Control only in a frame of RealmQuill and only for the GM: players must not change scenes through RealmQuill.
    if (window.parent === window || !game.user.isGM) return;
    window.addEventListener('message', onMessage);
    Hooks.on('canvasReady', (canvas) => postToRealmQuill(envelope(MESSAGE.EVENT, { event: 'sceneChanged', data: { scene: canvas.scene?.name ?? null } })));
});
