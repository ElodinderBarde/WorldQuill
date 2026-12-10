// Visibility of layers by mode and height level. Pure rules, used by the canvas and by the layer panel.

import { ABOVE_MODE, VISIBILITY } from './mapDocument.js';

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
    if (layer.visibility === VISIBILITY.HIDDEN) return 0;
    const own = layer.visibility === VISIBILITY.PARTIAL ? PARTIAL_OPACITY : 1;
    if (layer.level <= levels.active) return own;
    return levels.above === ABOVE_MODE.HIDDEN ? 0 : own * ABOVE_LEVEL_OPACITY;
}

/** Elements of a layer can be selected and changed only on the active level and when the layer is not locked. */
export const isEditable = (layer, levels) => !layer.locked && layer.level === levels.active && layer.visibility !== VISIBILITY.HIDDEN;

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
