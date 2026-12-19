// Neutral scene for virtual tabletops (Foundry VTT, Universal VTT), built from a Map Maker document. Pure functions.
// The format adapters (foundryScene.js, universalVtt.js) only translate this scene; the rules stand here once.
//
// Coordinates of the scene are pixels of the exported picture: the document uses meters, the picture has
// pixelsPerMeter = picture width / map width.
import { ELEMENT_TYPE, LAYER_KIND, PATH_ROLE, VISIBILITY } from '../mapDocument.js';
import { GRID_SHAPE, DEFAULT_CELL_METERS } from '../grid.js';
import { lightOfStamp } from './lightSources.js';

export const WALL_KIND = Object.freeze({ WALL: 'WALL', DOOR: 'DOOR', WINDOW: 'WINDOW' });

const KIND_OF_ROLE = { [PATH_ROLE.WALL]: WALL_KIND.WALL, [PATH_ROLE.DOOR]: WALL_KIND.DOOR, [PATH_ROLE.WINDOW]: WALL_KIND.WINDOW };

// Stamps of town walls (tools/map-assets/landscapeStamps.mjs): the wall runs along the long side through the middle.
const WALL_STAMP = /^ls-wall-[a-z]+-(straight\d+|end|gate)$/;
const GATE_STAMP = /-gate$/;

/** Segments [x1, y1, x2, y2] of a path; a closed path also joins the last point to the first. */
export function pathSegments(points, closed) {
    const segments = [];
    for (let index = 0; index + 3 < points.length; index += 2) {
        segments.push([points[index], points[index + 1], points[index + 2], points[index + 3]]);
    }
    if (closed && points.length >= 6) segments.push([points.at(-2), points.at(-1), points[0], points[1]]);
    return segments;
}

/** Line through the middle of a rotated stamp along its longer side, in meters. */
export function stampCenterLine({ x, y, w, h, rotation = 0 }) {
    const half = Math.max(w, h) / 2;
    const angle = ((rotation + (w >= h ? 0 : 90)) * Math.PI) / 180;
    const dx = Math.cos(angle) * half;
    const dy = Math.sin(angle) * half;
    return [x - dx, y - dy, x + dx, y + dy];
}

/** Layers of one height level that the players see (not hidden, no notes, no grid). */
function sceneLayers(document, level) {
    return document.layers.filter((layer) => (layer.level ?? 0) === level && layer.visibility !== VISIBILITY.HIDDEN
        && (layer.kind === LAYER_KIND.TERRAIN || layer.kind === LAYER_KIND.OBJECTS));
}

/** Grid of the scene: the first visible grid layer, otherwise squares of 1.5 m (5 ft). */
function sceneGrid(document) {
    const layer = document.layers.find((candidate) => candidate.kind === LAYER_KIND.GRID && candidate.visibility !== VISIBILITY.HIDDEN);
    return { shape: layer?.grid?.shape ?? GRID_SHAPE.SQUARE, cellM: layer?.grid?.cellM ?? DEFAULT_CELL_METERS };
}

/**
 * @param {{ document: object, name: string, picture: { width: number, height: number }, assetKeyById: Map<number, string>,
 *           level?: number }} input
 * @returns {{ name, width, height, pixelsPerMeter, grid: { shape, cellM, sizePx }, walls: Array<{ c: number[], kind }>,
 *             lights: Array<{ x, y, brightM, dimM, color, animation }> }}
 */
export function buildVttScene({ document, name, picture, assetKeyById, level = 0 }) {
    const pixelsPerMeter = picture.width / document.size.widthM;
    const toPx = (values) => values.map((value) => Math.round(value * pixelsPerMeter * 10) / 10);
    const grid = sceneGrid(document);
    const walls = [];
    const lights = [];

    sceneLayers(document, level).flatMap((layer) => layer.elements).forEach((element) => {
        if (element.type === ELEMENT_TYPE.PATH && KIND_OF_ROLE[element.style?.role]) {
            pathSegments(element.points, element.closed)
                .forEach((segment) => walls.push({ c: toPx(segment), kind: KIND_OF_ROLE[element.style.role] }));
        } else if (element.type === ELEMENT_TYPE.STAMP) {
            const key = assetKeyById.get(element.assetId);
            if (key && WALL_STAMP.test(key)) {
                walls.push({ c: toPx(stampCenterLine(element)), kind: GATE_STAMP.test(key) ? WALL_KIND.DOOR : WALL_KIND.WALL });
            }
            const light = lightOfStamp(key);
            if (light) {
                const [x, y] = toPx([element.x, element.y]);
                lights.push({ x, y, ...light });
            }
        } else if (element.type === ELEMENT_TYPE.AREA && element.cave) {
            pathSegments(element.points, true).forEach((segment) => walls.push({ c: toPx(segment), kind: WALL_KIND.WALL }));
        }
    });

    return {
        name,
        width: picture.width,
        height: picture.height,
        pixelsPerMeter,
        grid: { ...grid, sizePx: Math.round(grid.cellM * pixelsPerMeter) },
        walls,
        lights,
    };
}
