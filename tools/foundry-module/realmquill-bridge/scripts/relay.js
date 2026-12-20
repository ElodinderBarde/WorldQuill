// Connection to RealmQuill: the module reads commands over a push channel (SSE over fetch) and sends the answers.
// RealmQuill does not need to reach Foundry; Foundry may run anywhere (own server, hoster, at home).
/* global game, ui */
import { COMMANDS } from './commands.js';
import { MODULE_ID, TOKEN_HEADER, createSseParser, reconnectDelayMs } from './protocol.js';

const HTTP_FORBIDDEN = 403;

let controller = null;
let attempt = 0;
let connectedOnce = false;

const setting = (key) => game.settings.get(MODULE_ID, key);
const headers = () => ({ [TOKEN_HEADER]: setting('token') });

/** The picture of a map comes as file id; the module loads it from RealmQuill. */
async function withFiles(args) {
    const picture = args?.picture;
    if (!picture?.fileId) return args;
    const response = await fetch(`${setting('url')}/api/foundry-relay/files/${encodeURIComponent(picture.fileId)}`, { headers: headers() });
    if (!response.ok) throw new Error(game.i18n.localize('REALMQUILL.Error.FileMissing'));
    return { ...args, picture: { blob: await response.blob(), fileName: picture.fileName } };
}

async function answer(requestId, result) {
    await fetch(`${setting('url')}/api/foundry-relay/results`, {
        method: 'POST',
        headers: { ...headers(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, ...result }),
    });
}

async function runCommand({ requestId, command, args }) {
    const handler = COMMANDS[command];
    if (!handler) {
        await answer(requestId, { ok: false, error: game.i18n.format('REALMQUILL.Error.UnknownCommand', { command }) });
        return;
    }
    try {
        const value = await handler(await withFiles(args ?? {}));
        await answer(requestId, { ok: true, value: value ?? null });
    } catch (error) {
        await answer(requestId, { ok: false, error: error?.message ?? String(error) });
    }
}

function streamUrl() {
    const query = new URLSearchParams({
        world: game.world?.title ?? '',
        foundryVersion: game.version ?? '',
        moduleVersion: game.modules.get(MODULE_ID)?.version ?? '',
        user: game.user?.name ?? '',
        foundryUrl: window.location.origin,
    });
    return `${setting('url')}/api/foundry-relay/stream?${query}`;
}

async function readStream(signal) {
    const response = await fetch(streamUrl(), { headers: { ...headers(), Accept: 'text/event-stream' }, signal, cache: 'no-store' });
    if (response.status === HTTP_FORBIDDEN) {
        await game.settings.set(MODULE_ID, 'token', '');
        ui.notifications.error(game.i18n.localize('REALMQUILL.Error.LinkInvalid'));
        return false;
    }
    if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
    attempt = 0;
    if (!connectedOnce) ui.notifications.info(game.i18n.localize('REALMQUILL.Connected'));
    connectedOnce = true;
    const parser = createSseParser(({ event, data }) => {
        if (event === 'command') runCommand(JSON.parse(data));
    });
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
        const { value, done } = await reader.read();
        if (done) return true;
        parser.push(value);
    }
}

async function connectLoop(signal) {
    while (!signal.aborted) {
        try {
            if (!(await readStream(signal))) return;
        } catch (error) {
            if (signal.aborted) return;
            console.warn(`${MODULE_ID} | Verbindung zu RealmQuill unterbrochen:`, error);
        }
        await new Promise((resolve) => setTimeout(resolve, reconnectDelayMs(attempt)));
        attempt += 1;
    }
}

/** Starts (or restarts) the connection, when this browser is the GM and holds a coupling. */
export function startRelay() {
    stopRelay();
    if (!game.user.isGM || !setting('token') || !setting('url')) return;
    controller = new AbortController();
    connectLoop(controller.signal);
}

export function stopRelay() {
    controller?.abort();
    controller = null;
}

/** Couples this Foundry with a RealmQuill account: code from RealmQuill (Einstellungen > Foundry VTT). */
export async function pair(url, code) {
    const response = await fetch(`${url}/api/foundry-relay/pair`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, world: game.world?.title ?? null }),
    });
    if (!response.ok) throw new Error(game.i18n.localize('REALMQUILL.Pair.Failed'));
    const { token } = await response.json();
    await game.settings.set(MODULE_ID, 'url', url);
    await game.settings.set(MODULE_ID, 'token', token);
    connectedOnce = false;
    startRelay();
}
