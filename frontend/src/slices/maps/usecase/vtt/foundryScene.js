// Foundry VTT scene (data model of Foundry 12, checked against 12.331) from the neutral scene. Pure function.
// Import in Foundry: create a scene, right click > "Import Data" with this file; the picture must lie on the Foundry
// server under the path of background.src (the export names the file; the module uploads it itself).
import { GRID_SHAPE } from '../grid.js';
import { WALL_KIND } from './vttScene.js';

// CONST.WALL_SENSE_TYPES, CONST.WALL_MOVEMENT_TYPES, CONST.WALL_DOOR_TYPES, CONST.WALL_DOOR_STATES, CONST.GRID_TYPES.
const SENSE = { NONE: 0, LIMITED: 10, NORMAL: 20 };
const MOVE = { NONE: 0, NORMAL: 20 };
const DOOR = { NONE: 0, DOOR: 1 };
const DOOR_STATE_CLOSED = 0;
const GRID_TYPE = { SQUARE: 1, HEX_ODD_ROWS: 2 };

const WALL_SENSES = {
    [WALL_KIND.WALL]: { move: MOVE.NORMAL, sight: SENSE.NORMAL, light: SENSE.NORMAL, sound: SENSE.NORMAL, door: DOOR.NONE },
    [WALL_KIND.DOOR]: { move: MOVE.NORMAL, sight: SENSE.NORMAL, light: SENSE.NORMAL, sound: SENSE.NORMAL, door: DOOR.DOOR },
    // A window stops movement, lets sight and light through and muffles sound.
    [WALL_KIND.WINDOW]: { move: MOVE.NORMAL, sight: SENSE.NONE, light: SENSE.NONE, sound: SENSE.LIMITED, door: DOOR.NONE },
};

const LIGHT_ALPHA = 0.5;
const ANIMATION_SPEED = 3;
const ANIMATION_INTENSITY = 3;

/**
 * @param scene result of buildVttScene
 * @param {{ backgroundPath: string, realmQuillMapId?: number }} options backgroundPath: path of the picture on the Foundry server
 */
export function toFoundryScene(scene, { backgroundPath, realmQuillMapId = null }) {
    return {
        name: scene.name,
        width: scene.width,
        height: scene.height,
        padding: 0,
        background: { src: backgroundPath },
        grid: {
            type: scene.grid.shape === GRID_SHAPE.HEX ? GRID_TYPE.HEX_ODD_ROWS : GRID_TYPE.SQUARE,
            size: scene.grid.sizePx,
            distance: scene.grid.cellM,
            units: 'm',
        },
        // Fog of war of Foundry: tokens see only what their vision reaches, explored parts stay uncovered.
        tokenVision: true,
        fog: { exploration: true },
        // Daylight with global light: a token sees everything its walls allow; lights matter when the DM darkens the scene.
        environment: { darknessLevel: 0, globalLight: { enabled: true } },
        walls: scene.walls.map(({ c, kind }) => ({ c, ...WALL_SENSES[kind], ds: DOOR_STATE_CLOSED, dir: 0 })),
        lights: scene.lights.map(({ x, y, brightM, dimM, color, animation }) => ({
            x,
            y,
            walls: true,
            vision: false,
            config: {
                bright: brightM,
                dim: dimM,
                color,
                alpha: LIGHT_ALPHA,
                angle: 360,
                animation: animation ? { type: animation, speed: ANIMATION_SPEED, intensity: ANIMATION_INTENSITY } : { type: null },
            },
        })),
        flags: { realmquill: { mapId: realmQuillMapId } },
    };
}
