// Height levels (Etagen) of a Map Maker map on the place map: the layer pictures grouped by level, one switch per
// level, and the markers of hidden levels. Pure functions; the switches use the layer overrides of drawnMapLayerView.js.
import { levelName } from '../../maps/usecase/levels.js';
import { drawnLayerShown, setDrawnLayers } from './drawnMapLayerView.js';

/** Level of a layer; older pictures without level lie on the ground. */
const levelOf = (layer) => layer.level ?? 0;

/**
 * Groups of the switchable layer pictures, top level first: [{ level, name, layers }]. Empty when the map has only one
 * level: then the panel shows the plain layer list.
 */
export function levelGroups(layers) {
    const levels = [...new Set(layers.map(levelOf))].sort((a, b) => b - a);
    if (levels.length < 2) return [];
    return levels.map((level) => ({ level, name: levelName(level), layers: layers.filter((layer) => levelOf(layer) === level) }));
}

/** A level is shown while at least one of its layers is shown. */
export const levelShown = (overrides, mapId, group) => group.layers.some((layer) => drawnLayerShown(overrides, mapId, layer));

/** New overrides: all layers of the level shown, or all hidden when one of them was shown. */
export const toggleLevel = (overrides, mapId, group) => setDrawnLayers(overrides, mapId, group.layers, !levelShown(overrides, mapId, group));

/** Levels whose layers are all hidden; their markers are not shown. Empty for a map with one level. */
export function hiddenLevels(overrides, mapId, layers) {
    return levelGroups(layers).filter((group) => !levelShown(overrides, mapId, group)).map((group) => group.level);
}

/** A marker without level belongs to every level and stays visible. */
export const isOnShownLevel = (marker, hidden) => marker.level == null || !hidden.includes(marker.level);

/** Level for a new marker: the only shown level of a map with several levels, else none. */
export function defaultMarkerLevel(overrides, mapId, layers) {
    const groups = levelGroups(layers);
    const shown = groups.filter((group) => levelShown(overrides, mapId, group));
    return shown.length === 1 ? shown[0].level : null;
}
