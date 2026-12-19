// Message protocol between RealmQuill and the RealmQuill module inside FoundryVTT (window.postMessage). Pure functions.
// The same names stand in tools/foundry-module/scripts/bridge.js; a change needs both sides and a new PROTOCOL_VERSION.

export const PROTOCOL = 'realmquill-foundry';
export const PROTOCOL_VERSION = 1;

/** Message types. Requests from RealmQuill get an answer with the same requestId. */
export const MESSAGE = Object.freeze({
    HELLO: 'hello', // RealmQuill -> Foundry: start of the handshake
    READY: 'ready', // Foundry -> RealmQuill: module is active (payload: { foundryVersion, world, user, moduleVersion })
    COMMAND: 'command', // RealmQuill -> Foundry: { command, args }
    RESULT: 'result', // Foundry -> RealmQuill: { ok, value } or { ok: false, error }
    EVENT: 'event', // Foundry -> RealmQuill: { event, data } without request (e.g. a scene changed)
});

/** Commands of the first version. The use cases of the planning phase add more. */
export const COMMAND = Object.freeze({
    PING: 'ping',
    GET_STATUS: 'getStatus',
    // { scene: Foundry scene data (foundryScene.js), picture: { blob, fileName, folder } } -> { sceneId, created }
    IMPORT_SCENE: 'importScene',
    // { sceneId, characters: [{ id, name, img }] } -> { created, placed }: one actor (type npc) and one token per character
    SYNC_PARTY_TOKENS: 'syncPartyTokens',
    // { sceneId, on } -> { on }: on = activate the scene for the players and look through the party tokens (fog of war)
    PLAYER_VIEW: 'playerView',
});

/** Envelope of a message. */
export function message(type, payload = {}, requestId = null) {
    return { protocol: PROTOCOL, version: PROTOCOL_VERSION, type, requestId, payload };
}

/** True for a message of this protocol in a version this side understands. */
export function isProtocolMessage(data) {
    return data !== null && typeof data === 'object' && data.protocol === PROTOCOL
        && data.version === PROTOCOL_VERSION && Object.values(MESSAGE).includes(data.type);
}

/**
 * Checks the address of the Foundry server from the settings.
 * @returns {{ ok: true, url: string, origin: string } | { ok: false, error: string }}
 */
export function parseFoundryUrl(text) {
    const trimmed = (text ?? '').trim();
    if (trimmed === '') return { ok: false, error: 'Bitte die Adresse des Foundry-Servers eingeben.' };
    let url;
    try {
        url = new URL(trimmed);
    } catch {
        return { ok: false, error: 'Die Adresse ist ungültig. Beispiel: http://localhost:30000' };
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        return { ok: false, error: 'Die Adresse muss mit http:// oder https:// beginnen.' };
    }
    return { ok: true, url: url.href, origin: url.origin };
}

/**
 * Warning when the browser will block the frame: a page on https may not show a frame on http (mixed content).
 * @returns {string | null}
 */
export function mixedContentWarning(pageProtocol, foundryUrl) {
    return pageProtocol === 'https:' && foundryUrl.startsWith('http:')
        ? 'RealmQuill läuft über https, Foundry über http. Der Browser blockiert diese Verbindung. Foundry braucht https.'
        : null;
}
