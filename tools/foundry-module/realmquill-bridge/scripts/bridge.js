// RealmQuill Bridge: answers RealmQuill when Foundry runs in a frame of RealmQuill (window.postMessage).
// The protocol is the same as in frontend/src/slices/foundry/usecase/foundryProtocol.js; change both sides together.
/* global Hooks, game, canvas, foundry, FilePicker, Scene, Actor */

const MODULE_ID = 'realmquill-bridge';
const PROTOCOL = 'realmquill-foundry';
const PROTOCOL_VERSION = 1;
const MESSAGE = { HELLO: 'hello', READY: 'ready', COMMAND: 'command', RESULT: 'result', EVENT: 'event' };

const FLAG_SCOPE = 'realmquill';
const TOKEN_DISPOSITION_FRIENDLY = 1;

/** Scene of a RealmQuill map (flag realmquill.mapId), or undefined. */
const sceneOfMap = (mapId) => game.scenes.find((scene) => scene.getFlag(FLAG_SCOPE, 'mapId') === mapId);

/** Actor type for the party: "npc" as asked, otherwise the first actor type of the game system. */
function partyActorType() {
    const types = game.documentTypes?.Actor ?? [];
    return types.includes('npc') ? 'npc' : types.find((type) => type !== 'base') ?? 'base';
}

async function uploadPicture({ blob, fileName, folder }) {
    const picker = foundry.applications?.apps?.FilePicker ?? FilePicker;
    try {
        await picker.createDirectory('data', folder);
    } catch {
        // The folder exists already.
    }
    const result = await picker.upload('data', folder, new File([blob], fileName, { type: blob.type }), {}, { notify: false });
    return result?.path ?? `${folder}/${fileName}`;
}

/** Creates the scene or replaces walls, lights and settings of the scene of the same map. */
async function importScene({ scene, picture }) {
    const path = await uploadPicture(picture);
    const data = { ...scene, background: { ...scene.background, src: path } };
    const existing = sceneOfMap(scene.flags?.realmquill?.mapId ?? null);
    if (!existing) {
        const created = await Scene.create(data);
        return { sceneId: created.id, created: true };
    }
    const { walls, lights, ...settings } = data;
    await existing.deleteEmbeddedDocuments('Wall', existing.walls.map((wall) => wall.id));
    await existing.deleteEmbeddedDocuments('AmbientLight', existing.lights.map((light) => light.id));
    await existing.update(settings);
    await existing.createEmbeddedDocuments('Wall', walls);
    await existing.createEmbeddedDocuments('AmbientLight', lights);
    return { sceneId: existing.id, created: false };
}

/** One linked actor per character (flag realmquill.characterId) and one token per actor on the scene. */
async function syncPartyTokens({ sceneId, characters }) {
    const scene = game.scenes.get(sceneId);
    if (!scene) throw new Error('Szene nicht gefunden.');
    let created = 0;
    let placed = 0;
    const gridSize = scene.grid.size;
    for (const [index, character] of characters.entries()) {
        let actor = game.actors.find((candidate) => candidate.getFlag(FLAG_SCOPE, 'characterId') === character.id);
        if (!actor) {
            actor = await Actor.create({
                name: character.name,
                type: partyActorType(),
                img: character.img,
                flags: { [FLAG_SCOPE]: { characterId: character.id } },
                prototypeToken: {
                    name: character.name,
                    actorLink: true,
                    disposition: TOKEN_DISPOSITION_FRIENDLY,
                    texture: { src: character.img },
                    sight: { enabled: true, range: 0 },
                },
            });
            created += 1;
        }
        if (scene.tokens.some((token) => token.actorId === actor.id)) continue;
        // Row in the middle of the scene, one cell apart.
        const tokenData = (await actor.getTokenDocument({
            x: Math.round(scene.width / 2 + (index - characters.length / 2) * gridSize),
            y: Math.round(scene.height / 2),
        })).toObject();
        await scene.createEmbeddedDocuments('Token', [tokenData]);
        placed += 1;
    }
    return { created, placed };
}

/** on: show the scene to everybody and look through the party tokens (fog of war); off: GM view again. */
async function playerView({ sceneId, on }) {
    const scene = game.scenes.get(sceneId);
    if (!scene) throw new Error('Szene nicht gefunden.');
    if (!on) {
        canvas.tokens?.releaseAll();
        return { on: false };
    }
    await scene.activate();
    if (canvas.scene?.id !== scene.id) await scene.view();
    canvas.tokens.releaseAll();
    canvas.tokens.placeables
        .filter((token) => token.actor?.getFlag(FLAG_SCOPE, 'characterId') != null)
        .forEach((token) => token.control({ releaseOthers: false }));
    return { on: true };
}

// Commands. A new use case = a new entry; the value of the function is the answer.
const COMMANDS = {
    importScene,
    syncPartyTokens,
    playerView,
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
