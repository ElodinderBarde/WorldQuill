// Pure rules of the editor tools: which layer receives a new element, element factories, moving, duplicating.

import { snapStamp, snapToVertex } from './grid.js';
import { renewGroups } from './groups.js';
import { isEditable } from './levels.js';
import { pathRole } from './mapLabels.js';
import {
    acceptsElement, activeLayer, BRUSH_MODE, ELEMENT_TYPE, FILL_MODE, LAYER_KIND, PATH_CAP, PATH_ROLE,
} from './mapDocument.js';
import { PATTERN_PRESETS } from './patterns/backgroundPatterns.js';
import { caveOf, DEFAULT_ROUGH_BRUSH } from './roughBrush.js';
import { closeRing, DRAW_SHAPE, sameDirection, translateParts } from './shapes.js';
import { DEFAULT_STAMP_BRUSH } from './stampBrush.js';
import { simplifyIndices } from './strokes.js';

/** Distance in meters below which a click counts as "on the first point" (closes a path); scaled by the zoom. */
export const CLOSE_DISTANCE_PIXELS = 10;
/** Freehand strokes keep points at least this part of the brush size apart. */
export const STROKE_POINT_STEP = 0.2;
/** Douglas-Peucker tolerance of a freehand stroke, as part of the brush size. */
export const STROKE_SIMPLIFY = 0.05;
export const MIN_AREA_POINTS = 3;
export const MIN_PATH_POINTS = 2;

export const DEFAULT_TOOL_SETTINGS = Object.freeze({
    pathRole: 'WALL',
    pathColor: pathRole('WALL').color,
    pathWidthM: pathRole('WALL').widthM,
    pathDashed: false,
    pathRound: 0,
    /** Square ends at the end points (loose wall pieces); otherwise round. */
    pathSquareEnds: false,
    /** Surface of new roads (patterns/roadTextures.js); null: plain colour. */
    pathTexture: null,
    areaShape: DRAW_SHAPE.FREE,
    areaRound: 0,
    brushShape: DRAW_SHAPE.FREE,
    areaFill: { mode: FILL_MODE.PATTERN, color: '#7f9c5a', pattern: PATTERN_PRESETS.find((p) => p.id === 'dirt').style, textureAssetId: null, tileM: 2, opacity: 1 },
    areaStroke: false,
    brush: { mode: BRUSH_MODE.TIP, assetId: null, pattern: PATTERN_PRESETS.find((p) => p.id === 'meadow').style, color: '#3f6b2a', sizeM: 2, opacity: 0.8, spacing: 0.25, pressureSize: null, pressureOpacity: null },
    noteColor: '#ffe58a',
    stampBrush: DEFAULT_STAMP_BRUSH,
    rough: DEFAULT_ROUGH_BRUSH,
});

/**
 * Layer that receives a new element of the type: the active layer when it accepts the type and is editable,
 * otherwise the first editable layer of the active level that accepts it (top first). null: no layer fits.
 */
export function targetLayerFor(document, elementType) {
    const fits = (layer) => acceptsElement(layer, elementType) && isEditable(layer, document.levels);
    const active = activeLayer(document);
    if (active && fits(active)) return active;
    return [...document.layers].reverse().find(fits) ?? null;
}

/**
 * Layer of a cliff path: the active terrain layer, else the top editable terrain layer, so the cliff lies below the
 * buildings; else the layer of new paths.
 */
export function cliffLayerFor(document) {
    const terrain = (layer) => layer.kind === LAYER_KIND.TERRAIN && acceptsElement(layer, ELEMENT_TYPE.PATH) && isEditable(layer, document.levels);
    const active = activeLayer(document);
    if (active && terrain(active)) return active;
    return [...document.layers].reverse().find(terrain) ?? targetLayerFor(document, ELEMENT_TYPE.PATH);
}

/**
 * Layer of the cave of the rock brush: the editable layer that has a cave already, else the lowest editable terrain
 * layer (the rock covers what lies below it, the elements above stay visible), else the layer of new areas.
 */
export function caveLayerFor(document) {
    const editable = document.layers.filter((layer) => isEditable(layer, document.levels) && acceptsElement(layer, ELEMENT_TYPE.AREA));
    return editable.find((layer) => caveOf(layer))
        ?? editable.find((layer) => layer.kind === LAYER_KIND.TERRAIN)
        ?? targetLayerFor(document, ELEMENT_TYPE.AREA);
}

/** German message when no layer accepts the element type. */
export function noLayerMessage(elementType) {
    const kind = elementType === ELEMENT_TYPE.NOTE ? 'Notizen' : 'Objekte oder Gelände';
    return `Keine passende Ebene: Lege auf der aktiven Höhenstufe eine Ebene «${kind}» an oder entsperre sie.`;
}

/** Style of a new path. Only roads carry a surface (style.texture); without one the field is missing. */
export function pathStyle(settings) {
    const style = { color: settings.pathColor, widthM: settings.pathWidthM, dash: settings.pathDashed, role: settings.pathRole };
    if (settings.pathSquareEnds) style.cap = PATH_CAP.BUTT;
    return settings.pathRole === PATH_ROLE.ROAD && settings.pathTexture ? { ...style, texture: settings.pathTexture } : style;
}

/** True when the line ends square ("Eckige Enden"). */
export const hasSquareEnds = (style) => style?.cap === PATH_CAP.BUTT;

/** Style with round or square ends; round removes the field (as in older documents). */
export function withSquareEnds(style, square) {
    const rest = { ...style };
    delete rest.cap;
    return square ? { ...rest, cap: PATH_CAP.BUTT } : rest;
}

/** True when the element is a line that "Füllen" can turn into an area: a path or a painting brush stroke. */
export const canFillShape = (element) => element?.type === ELEMENT_TYPE.PATH
    || (element?.type === ELEMENT_TYPE.STROKE && element.brush?.mode !== BRUSH_MODE.BLEND && element.brush?.mode !== BRUSH_MODE.SOFTEN);

/**
 * Area inside a drawn line (button "Füllen"): the line and its merged parts become the rings, closed from the last
 * point back to the first. The fill comes from the area tool; the rounding from the line.
 */
export const filledShape = (id, element, settings) => ({
    id,
    type: ELEMENT_TYPE.AREA,
    points: sameDirection(element.points),
    parts: (element.parts ?? []).map(sameDirection),
    fill: { ...settings.areaFill },
    stroke: null,
    round: element.round ?? 0,
});

export const createPath = (id, points, settings, closed = false) => ({
    id,
    type: ELEMENT_TYPE.PATH,
    points,
    closed,
    style: pathStyle(settings),
    round: settings.pathRound ?? 0,
});

export const createArea = (id, points, settings) => ({
    id,
    type: ELEMENT_TYPE.AREA,
    points,
    fill: { ...settings.areaFill },
    stroke: settings.areaStroke ? { color: settings.pathColor, widthM: settings.pathWidthM } : null,
    round: settings.areaRound ?? 0,
});

/**
 * Brush stroke. Freehand: the raw points are thinned out relative to the brush size. A shape (closed) keeps its
 * exact points and ends on its first point, so the tips follow the whole outline.
 * pressures: pen pressure per raw point (freehand with a pen) or null; kept for the points that stay.
 */
export function createStroke(id, rawPoints, brush, closed = false, pressures = null) {
    if (closed) return { id, type: ELEMENT_TYPE.STROKE, points: closeRing(rawPoints), brush: { ...brush } };
    const kept = simplifyIndices(rawPoints, brush.sizeM * STROKE_SIMPLIFY);
    const stroke = { id, type: ELEMENT_TYPE.STROKE, points: kept.flatMap((i) => [rawPoints[2 * i], rawPoints[2 * i + 1]]), brush: { ...brush } };
    return pressures?.length === rawPoints.length / 2 ? { ...stroke, pressures: kept.map((i) => pressures[i]) } : stroke;
}

export const createNote = (id, x, y, color, text = 'Notiz') => ({ id, type: ELEMENT_TYPE.NOTE, x, y, text, color });

/** Element moved by dx, dy meters. */
export function moveElement(element, dx, dy) {
    if (element.points) return translateParts(element, dx, dy);
    return { ...element, x: element.x + dx, y: element.y + dy };
}

/** Copies with new ids, shifted by offset meters (Ctrl+D). Copied groups become new groups. */
export const duplicateElements = (elements, newId, offset) =>
    renewGroups(elements.map((element) => ({ ...moveElement(element, offset, offset), id: newId() })), newId);

/** Point snapped to the grid corners, when a snapping grid exists. */
export const snapPoint = (grid, x, y) => (grid ? snapToVertex(grid, x, y) : { x, y });

/** Stamp centre snapped so that its footprint covers whole cells. */
export function snapStampCenter(grid, asset, x, y) {
    if (!grid || !asset) return { x, y };
    return snapStamp(grid, x, y, asset.footprintCellsWide, asset.footprintCellsHigh);
}

/** Step of an arrow key: one cell with a snapping grid, else 0.5 m; with Shift ten times more. */
export function arrowStep(grid, large) {
    const base = grid ? grid.cellM : 0.5;
    return large ? base * 10 : base;
}

/** True when the layer kind can hold elements (the grid layer cannot). */
export const holdsElements = (layer) => layer.kind !== LAYER_KIND.GRID;
