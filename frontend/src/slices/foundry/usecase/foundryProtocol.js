// Commands of RealmQuill for the module "RealmQuill Bridge" (tools/foundry-module/realmquill-bridge/scripts/commands.js).
// A new command needs both sides.

export const COMMAND = Object.freeze({
    PING: 'ping',
    GET_STATUS: 'getStatus',
    // { scene: Foundry scene data (foundryScene.js), picture: { blob, fileName } } -> { sceneId, created }
    IMPORT_SCENE: 'importScene',
    // { sceneId, characters: [{ id, name, img }] } -> { created, placed }: one actor (type npc) and one token per character
    SYNC_PARTY_TOKENS: 'syncPartyTokens',
    // { sceneId, on } -> { on }: on = activate the scene for the players and look through the party tokens (fog of war)
    PLAYER_VIEW: 'playerView',
});

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Checks the address of the Foundry server (for the button that opens Foundry).
 * @returns {{ ok: true, url: string } | { ok: false, error: string }}
 */
export function parseFoundryUrl(text) {
    const trimmed = (text ?? '').trim();
    if (trimmed === '') return { ok: false, error: 'Bitte die Adresse des Foundry-Servers eingeben.' };
    let url;
    try {
        url = new URL(trimmed);
    } catch {
        return { ok: false, error: 'Die Adresse ist ungültig. Beispiel: https://foundry.example.com' };
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        return { ok: false, error: 'Die Adresse muss mit http:// oder https:// beginnen.' };
    }
    // A local Foundry speaks http (without own certificate); "https://localhost" ends in ERR_SSL_PROTOCOL_ERROR.
    if (url.protocol === 'https:' && LOCAL_HOSTS.has(url.hostname)) url.protocol = 'http:';
    return { ok: true, url: url.href };
}
