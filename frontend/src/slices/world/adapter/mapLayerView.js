// Layers of the map: markers and zones belong to one layer or to none. The map hides whole layers. The user's toggles
// are stored as keys (layer id as text, NO_LAYER_KEY for the items without layer): a toggled layer is hidden, a
// toggled layer with hiddenByDefault (layer "Wohnhäuser" of a published map) is shown. For the other layers the
// stored keys are the hidden layers, as before.

export const NO_LAYER_KEY = 'none';
export const NO_LAYER_NAME = 'Ohne Ebene';

/** Key of the layer of a marker or zone. */
export const layerKeyOf = (item) => (item.layerId == null ? NO_LAYER_KEY : String(item.layerId));

/** Key of a layer of the list (useMapLayers). */
export const layerKey = (layer) => String(layer.id);

/** Items whose layer is not hidden. hiddenKeys: array of layer keys. */
export function visibleOnLayers(items, hiddenKeys) {
    if (!hiddenKeys?.length) return items;
    const hidden = new Set(hiddenKeys);
    return items.filter((item) => !hidden.has(layerKeyOf(item)));
}

/** Shows a hidden layer or hides a shown one; returns a new array. */
export function toggleLayer(hiddenKeys, key) {
    const current = hiddenKeys ?? [];
    return current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key];
}

/** Keys of the hidden layers: a layer is hidden when its default and the toggle of the user disagree. */
export function hiddenLayerKeys(toggledKeys, layers) {
    const toggled = new Set(toggledKeys ?? []);
    const hidden = layers.filter((layer) => Boolean(layer.hiddenByDefault) !== toggled.has(layerKey(layer))).map(layerKey);
    return toggled.has(NO_LAYER_KEY) ? [...hidden, NO_LAYER_KEY] : hidden;
}

/** Toggles that show every layer: only the layers hidden by default are toggled. */
export function showAllToggles(layers) {
    return layers.filter((layer) => layer.hiddenByDefault).map(layerKey);
}

/**
 * Toggled keys without the layers that do not exist any more (deleted on another device); "Ohne Ebene" stays.
 * Without this, a deleted layer would count as toggled forever.
 */
export function knownHiddenKeys(hiddenKeys, layers) {
    const known = new Set([NO_LAYER_KEY, ...layers.map(layerKey)]);
    return (hiddenKeys ?? []).filter((key) => known.has(key));
}

/** Name of the layer of an item; NO_LAYER_NAME without layer or for an unknown layer. */
export function layerNameOf(item, layers) {
    if (item.layerId == null) return NO_LAYER_NAME;
    return layers.find((layer) => layer.id === item.layerId)?.name ?? NO_LAYER_NAME;
}

/**
 * Items grouped by layer, in the order of the layers (by name), "Ohne Ebene" last. Only groups with items.
 * An item of an unknown layer counts as without layer.
 * @returns {Array<{ key: string, name: string, items: Array }>}
 */
export function groupByLayer(items, layers) {
    const known = new Set(layers.map(layerKey));
    const keyOf = (item) => (known.has(layerKeyOf(item)) ? layerKeyOf(item) : NO_LAYER_KEY);
    const groups = [
        ...layers.map((layer) => ({ key: layerKey(layer), name: layer.name })),
        { key: NO_LAYER_KEY, name: NO_LAYER_NAME },
    ];
    return groups
        .map((group) => ({ ...group, items: items.filter((item) => keyOf(item) === group.key) }))
        .filter((group) => group.items.length > 0);
}

/** Number of markers and zones per layer key on this map. */
export function countByLayer(items) {
    return items.reduce((counts, item) => {
        const key = layerKeyOf(item);
        return { ...counts, [key]: (counts[key] ?? 0) + 1 };
    }, {});
}

// Sub-groups of a layer: the markers of one symbol (flag) on one layer, for example "Gebäude" > "Barbier". The user
// hides a sub-group with its key; zones have no symbol and only follow their layer.
const NO_SYMBOL = '';

/** Key of the sub-group of a marker: layer key and flag. */
export const symbolKeyOf = (marker) => `${layerKeyOf(marker)}|${marker.flag || NO_SYMBOL}`;

/**
 * Sub-groups per layer key: { [layerKey]: [{ key, flag, count }] } in the order the markers come.
 * labelOf(flag) is not needed here: the panel names and sorts the groups.
 */
export function symbolGroupsByLayer(markers) {
    const groups = {};
    markers.forEach((marker) => {
        const layer = layerKeyOf(marker);
        const key = symbolKeyOf(marker);
        const list = groups[layer] ?? (groups[layer] = []);
        const found = list.find((group) => group.key === key);
        if (found) found.count += 1;
        else list.push({ key, flag: marker.flag || NO_SYMBOL, count: 1 });
    });
    return groups;
}

/** Markers whose sub-group is not hidden. hiddenSymbolKeys: array of symbolKeyOf keys. */
export function visibleOnSymbols(markers, hiddenSymbolKeys) {
    if (!hiddenSymbolKeys?.length) return markers;
    const hidden = new Set(hiddenSymbolKeys);
    return markers.filter((marker) => !hidden.has(symbolKeyOf(marker)));
}
