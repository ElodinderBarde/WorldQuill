// Universal VTT file (.dd2vtt, format 0.3, as written by Dungeondraft) from the neutral scene. Pure function.
// Foundry reads it with the module "Universal Battlemap Importer"; other tabletops have their own importers.
// Positions are in grid cells, not in pixels. The picture is part of the file (base64).
import { WALL_KIND } from './vttScene.js';

const FORMAT = 0.3;
const LIGHT_INTENSITY = 1;
const AMBIENT_LIGHT = 'ffffffff';

/** "#ffa94d" -> "ffffa94d" (alpha first, as Dungeondraft writes it). */
const argb = (color) => `ff${color.replace('#', '')}`;

/**
 * @param scene result of buildVttScene
 * @param {string} pictureBase64 picture without the prefix "data:...;base64,"
 */
export function toUniversalVtt(scene, pictureBase64) {
    const cell = scene.grid.sizePx;
    const point = (x, y) => ({ x: x / cell, y: y / cell });
    const isPortal = (wall) => wall.kind !== WALL_KIND.WALL;
    return {
        format: FORMAT,
        resolution: {
            map_origin: { x: 0, y: 0 },
            map_size: { x: scene.width / cell, y: scene.height / cell },
            pixels_per_grid: cell,
        },
        line_of_sight: scene.walls.filter((wall) => !isPortal(wall)).map(({ c }) => [point(c[0], c[1]), point(c[2], c[3])]),
        objects_line_of_sight: [],
        portals: scene.walls.filter(isPortal).map(({ c, kind }) => ({
            position: point((c[0] + c[2]) / 2, (c[1] + c[3]) / 2),
            bounds: [point(c[0], c[1]), point(c[2], c[3])],
            rotation: Math.atan2(c[3] - c[1], c[2] - c[0]),
            closed: kind === WALL_KIND.DOOR,
            freestanding: false,
        })),
        environment: { baked_lighting: false, ambient_light: AMBIENT_LIGHT },
        lights: scene.lights.map(({ x, y, dimM, color }) => ({
            position: point(x, y),
            range: (dimM * scene.pixelsPerMeter) / cell,
            intensity: LIGHT_INTENSITY,
            color: argb(color),
            shadows: true,
        })),
        image: pictureBase64,
    };
}
