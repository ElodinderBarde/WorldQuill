// Visibility of layers by mode and height level. Pure rules, used by the canvas and by the layer panel.

import { ABOVE_MODE, LAYER_KIND, VISIBILITY } from './mapDocument.js';

/** True when the user hid the whole level (eye of the level in the layer list). levels.hidden: levels, may be missing. */
export const isLevelHidden = (levels, level) => (levels?.hidden ?? []).includes(level);

/** A hidden level hides its layers; the grid lies over the whole map and is not part of a level group. */
export const hiddenByLevel = (layer, levels) => layer.kind !== LAYER_KIND.GRID && isLevelHidden(levels, layer.level);

/** Levels after the eye of one level: hidden levels are stored in the document (levels.hidden), sorted. */
export function toggleLevelHidden(levels, level) {
    const hidden = levels.hidden ?? [];
    const after = hidden.includes(level) ? hidden.filter((entry) => entry !== level) : [...hidden, level].sort((a, b) => a - b);
    const rest = { ...levels };
    delete rest.hidden;
    return after.length > 0 ? { ...rest, hidden: after } : rest;
}

/** Opacity of a layer in mode "teilweise" (whole layer; a mask for one area comes later). */
export const PARTIAL_OPACITY = 0.4;
/** Opacity of levels above the active level when the user chose "transparent". */
export const ABOVE_LEVEL_OPACITY = 0.25;

/**
 * Opacity with which the canvas draws the layer, 0 = not drawn.
 * Layers below the active level stay fully visible (the ground under a bridge); levels above are transparent or
 * hidden, as the user decided.
 */
export function layerOpacity(layer, levels) {
    if (layer.visibility === VISIBILITY.HIDDEN || hiddenByLevel(layer, levels)) return 0;
    const own = layer.visibility === VISIBILITY.PARTIAL ? PARTIAL_OPACITY : 1;
    if (layer.level <= levels.active) return own;
    return levels.above === ABOVE_MODE.HIDDEN ? 0 : own * ABOVE_LEVEL_OPACITY;
}

/** Elements of a layer can be selected and changed only on the active level and when the layer is not locked. */
export const isEditable = (layer, levels) => !layer.locked && layer.level === levels.active && layer.visibility !== VISIBILITY.HIDDEN
    && !hiddenByLevel(layer, levels);

/** Next visibility mode for the eye button: sichtbar -> teilweise -> ausgeblendet -> sichtbar. */
export function nextVisibility(visibility) {
    if (visibility === VISIBILITY.VISIBLE) return VISIBILITY.PARTIAL;
    if (visibility === VISIBILITY.PARTIAL) return VISIBILITY.HIDDEN;
    return VISIBILITY.VISIBLE;
}

/** The levels that the map uses, always with 0, sorted from top to bottom. */
export function usedLevels(document) {
    const levels = new Set([0, document.levels.active, ...document.layers.map((layer) => layer.level)]);
    return [...levels].sort((a, b) => b - a);
}

/** Name of a level for the UI. */
export function levelName(level) {
    if (level === 0) return 'Boden (0)';
    if (level < 0) return `Untergrund (${level})`;
    return `Obergeschoss (+${level})`;
}

/**
 * Layer list of the panel, top first: the grid layers apart (they lie over the whole map), then one group per used
 * level from the top level down: { level, name, layers, hidden, active }. Layers keep their order inside a group.
 */
export function layerGroups(document) {
    const topFirst = [...document.layers].reverse();
    const grids = topFirst.filter((layer) => layer.kind === LAYER_KIND.GRID);
    const groups = usedLevels(document).map((level) => ({
        level,
        name: levelName(level),
        layers: topFirst.filter((layer) => layer.kind !== LAYER_KIND.GRID && layer.level === level),
        hidden: isLevelHidden(document.levels, level),
        active: level === document.levels.active,
    }));
    return { grids, groups };
}

/**
 * Index of the layer that the arrow swaps with (step 1: up, -1: down): the next layer of the same group in the drawing
 * order (same level, or both grids), so the layer moves visibly inside its group. -1 when there is none.
 */
export function swapPartnerIndex(layers, layerId, step) {
    const index = layers.findIndex((layer) => layer.id === layerId);
    if (index < 0) return -1;
    const layer = layers[index];
    const sameGroup = (other) => (layer.kind === LAYER_KIND.GRID
        ? other.kind === LAYER_KIND.GRID
        : other.kind !== LAYER_KIND.GRID && other.level === layer.level);
    for (let target = index + step; target >= 0 && target < layers.length; target += step) {
        if (sameGroup(layers[target])) return target;
    }
    return -1;
}
