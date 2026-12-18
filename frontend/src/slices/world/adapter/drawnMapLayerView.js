// Visibility of the layers of a Map Maker map on the place map. Stored per user as overrides of the default
// ("mapId:layerKey" -> shown), so a new layer starts with the default the editor gave it. Pure functions.

/** Pseudo layer of the grid: the place map draws it itself; hidden until the user shows it. */
export const GRID_LAYER = Object.freeze({ key: 'grid', name: 'Raster', hiddenByDefault: true });

const overrideKey = (mapId, layer) => `${mapId}:${layer.key}`;

export function drawnLayerShown(overrides, mapId, layer) {
    return overrides?.[overrideKey(mapId, layer)] ?? !layer.hiddenByDefault;
}

/** New overrides with the layer switched. */
export function toggleDrawnLayer(overrides, mapId, layer) {
    return { ...(overrides ?? {}), [overrideKey(mapId, layer)]: !drawnLayerShown(overrides, mapId, layer) };
}

/** New overrides with all given layers shown or hidden. */
export function setDrawnLayers(overrides, mapId, layers, shown) {
    const next = { ...(overrides ?? {}) };
    layers.forEach((layer) => { next[overrideKey(mapId, layer)] = shown; });
    return next;
}
