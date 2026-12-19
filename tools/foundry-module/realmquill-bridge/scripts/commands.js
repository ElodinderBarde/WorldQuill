// Commands of RealmQuill, executed with the Foundry API (version 12). A new use case = a new function in COMMANDS.
/* global game, canvas, foundry, FilePicker, Scene, Actor */
import { FLAG_SCOPE } from './protocol.js';
import { partyTokenPositions } from './placement.js';

const TOKEN_DISPOSITION_FRIENDLY = 1;
export const PICTURE_FOLDER = 'realmquill';

/** Scene of a RealmQuill map (flag realmquill.mapId), or undefined. */
const sceneOfMap = (mapId) => (mapId == null ? undefined : game.scenes.find((scene) => scene.getFlag(FLAG_SCOPE, 'mapId') === mapId));

function requireScene(sceneId) {
    const scene = game.scenes.get(sceneId);
    if (!scene) throw new Error(game.i18n.localize('REALMQUILL.Error.SceneMissing'));
    return scene;
}

/** Actor type for the party: "npc", otherwise the first actor type of the game system. */
function partyActorType() {
    const types = game.documentTypes?.Actor ?? [];
    return types.includes('npc') ? 'npc' : types.find((type) => type !== 'base') ?? 'base';
}

/** Uploads a picture into Data/<folder>; returns its path. */
export async function uploadPicture({ blob, fileName, folder = PICTURE_FOLDER }) {
    const picker = foundry.applications?.apps?.FilePicker ?? FilePicker;
    try {
        await picker.createDirectory('data', folder);
    } catch {
        // The folder exists already.
    }
    const file = blob instanceof File ? blob : new File([blob], fileName, { type: blob.type });
    const result = await picker.upload('data', folder, file, {}, { notify: false });
    return result?.path ?? `${folder}/${fileName}`;
}

/** Creates the scene, or replaces walls, lights and settings of the scene of the same RealmQuill map. */
export async function importScene({ scene, picture }) {
    const path = await uploadPicture(picture);
    const data = { ...scene, background: { ...scene.background, src: path } };
    const existing = sceneOfMap(scene.flags?.[FLAG_SCOPE]?.mapId);
    if (!existing) {
        const created = await Scene.create(data);
        return { sceneId: created.id, created: true };
    }
    const { walls = [], lights = [], ...settings } = data;
    await existing.deleteEmbeddedDocuments('Wall', existing.walls.map((wall) => wall.id));
    await existing.deleteEmbeddedDocuments('AmbientLight', existing.lights.map((light) => light.id));
    await existing.update(settings);
    await existing.createEmbeddedDocuments('Wall', walls);
    await existing.createEmbeddedDocuments('AmbientLight', lights);
    return { sceneId: existing.id, created: false };
}

async function partyActor(character) {
    const found = game.actors.find((candidate) => candidate.getFlag(FLAG_SCOPE, 'characterId') === character.id);
    if (found) {
        // Name and picture follow RealmQuill.
        if (found.name !== character.name || found.img !== character.img) {
            await found.update({ name: character.name, img: character.img, 'prototypeToken.name': character.name, 'prototypeToken.texture.src': character.img });
        }
        return { actor: found, created: false };
    }
    const actor = await Actor.create({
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
    return { actor, created: true };
}

/** One linked actor per character of the active party (flag realmquill.characterId) and one token per actor. */
export async function syncPartyTokens({ sceneId, characters = [] }) {
    const scene = requireScene(sceneId);
    const actors = [];
    let created = 0;
    for (const character of characters) {
        const result = await partyActor(character);
        actors.push(result.actor);
        if (result.created) created += 1;
    }
    const missing = actors.filter((actor) => !scene.tokens.some((token) => token.actorId === actor.id));
    const taken = new Set(scene.tokens.map((token) => `${token.x},${token.y}`));
    const positions = partyTokenPositions({ width: scene.width, height: scene.height, gridSize: scene.grid.size }, missing.length, taken);
    const tokens = await Promise.all(missing.map(async (actor, index) => (await actor.getTokenDocument(positions[index])).toObject()));
    if (tokens.length > 0) await scene.createEmbeddedDocuments('Token', tokens);
    return { created, placed: tokens.length };
}

/** on: show the scene to everybody and look through the party tokens (fog of war); off: GM view again. */
export async function playerView({ sceneId, on }) {
    const scene = requireScene(sceneId);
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

export const COMMANDS = {
    ping: () => 'pong',
    getStatus: () => ({
        world: game.world?.title ?? null,
        user: game.user?.name ?? null,
        isGM: game.user?.isGM ?? false,
        scene: game.scenes?.viewed?.name ?? null,
        usersOnline: game.users?.filter((user) => user.active).length ?? 0,
    }),
    importScene,
    syncPartyTokens,
    playerView,
};
