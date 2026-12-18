// What the user hides on one map of the large map: whole layers, sub-groups (layer and symbol), single markers and
// single zones. The state per map and user ({ hiddenLayers, hiddenSymbols, hiddenMarkers, hiddenZones }) is stored in
// the database (GET/PUT .../view-state). hiddenLayers are toggles as in mapLayerView.js: a toggled layer with
// hiddenByDefault (layer "Wohnhäuser") is shown. Pure functions; relative imports for node --test.
import {
    groupByLayer, hiddenLayerKeys, knownHiddenKeys, layerKeyOf, NO_LAYER_KEY, showAllToggles, symbolKeyOf,
} from './mapLayerView.js';

export const EMPTY_VIEW_STATE = Object.freeze({ hiddenLayers: [], hiddenSymbols: [], hiddenMarkers: [], hiddenZones: [] });

const listOf = (value) => (Array.isArray(value) ? value : []);

/** State with four arrays (an answer of the backend or an old value may lack one). */
export function normalizeViewState(state) {
    return {
        hiddenLayers: listOf(state?.hiddenLayers),
        hiddenSymbols: listOf(state?.hiddenSymbols),
        hiddenMarkers: listOf(state?.hiddenMarkers),
        hiddenZones: listOf(state?.hiddenZones),
    };
}

/**
 * Start state of a map without stored state: the layers and sub-groups that the browser stored for all maps until
 * step 210 (localStorage map.hiddenLayers, map.hiddenLayerSymbols); no single elements.
 */
export const legacyViewState = (storedLayers, storedSymbols) => normalizeViewState({
    hiddenLayers: storedLayers, hiddenSymbols: storedSymbols,
});

/** Adds the value or removes it; returns a new array. */
export const toggleIn = (list, value) => (list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]);

/** The state with one value of one list toggled (field: hiddenLayers, hiddenSymbols, hiddenMarkers, hiddenZones). */
export const toggleViewState = (state, field, value) => ({ ...state, [field]: toggleIn(listOf(state[field]), value) });

/** The state with the layer toggled; toggles of deleted layers drop out (as knownHiddenKeys). */
export const toggleLayerInViewState = (state, key, layers) => ({
    ...state, hiddenLayers: toggleIn(knownHiddenKeys(state.hiddenLayers, layers), key),
});

/** State that shows everything: only the layers hidden by default are toggled (shown). */
export const showAllViewState = (layers) => ({ ...EMPTY_VIEW_STATE, hiddenLayers: showAllToggles(layers) });

/**
 * Sets for the checks of one render: layers (hidden layer keys after the defaults), symbols, markers, zones.
 * toggles: the layer toggles without deleted layers (for toggleLayer).
 */
export function resolveVisibility(state, layers) {
    const toggles = knownHiddenKeys(state.hiddenLayers, layers);
    return {
        toggles,
        layerKeys: hiddenLayerKeys(toggles, layers),
        layers: new Set(hiddenLayerKeys(toggles, layers)),
        symbols: new Set(state.hiddenSymbols),
        markers: new Set(state.hiddenMarkers),
        zones: new Set(state.hiddenZones),
    };
}

/** A marker is on the map when its layer, its sub-group and the marker itself are shown. */
export const isMarkerShown = (marker, visibility) => !visibility.layers.has(layerKeyOf(marker))
    && !visibility.symbols.has(symbolKeyOf(marker)) && !visibility.markers.has(marker.id);

/** A zone is on the map when its layer and the zone itself are shown (zones have no sub-groups). */
export const isZoneShown = (zone, visibility) => !visibility.layers.has(layerKeyOf(zone)) && !visibility.zones.has(zone.id);

/**
 * Marker list of the large map: layers with their sub-groups (one per symbol) and markers.
 * [{ key, name, hidden, count, shownCount, groups: [{ key, flag, label, hidden, count, entries: [{ marker, hidden, shown }] }] }]
 * hidden: the switch of this row; shown: the marker is on the map (no switch above it hides it).
 * groupBySymbol: groupMarkersBySymbol (mapMarkerView.js; passed in, it needs the NPC symbols and their alias imports).
 */
export function markerListTree(markers, layers, visibility, groupBySymbol) {
    return groupByLayer(markers, layers).map((layer) => {
        const layerHidden = visibility.layers.has(layer.key);
        const groups = groupBySymbol(layer.items).map((group) => {
            const key = symbolKeyOf({ layerId: layer.key === NO_LAYER_KEY ? null : layer.key, flag: group.flag });
            const groupHidden = visibility.symbols.has(key);
            const entries = group.markers.map((marker) => {
                const hidden = visibility.markers.has(marker.id);
                return { marker, hidden, shown: !layerHidden && !groupHidden && !hidden };
            });
            return { key, flag: group.flag, label: group.label, hidden: groupHidden, count: entries.length, entries };
        });
        const shownCount = groups.reduce((sum, group) => sum + group.entries.filter((entry) => entry.shown).length, 0);
        return { key: layer.key, name: layer.name, hidden: layerHidden, count: layer.items.length, shownCount, groups };
    });
}

/** Zone list of the large map: [{ key, name, hidden, count, shownCount, entries: [{ zone, hidden, shown }] }]. */
export function zoneListTree(zones, layers, visibility) {
    return groupByLayer(zones, layers).map((layer) => {
        const layerHidden = visibility.layers.has(layer.key);
        const entries = layer.items.map((zone) => {
            const hidden = visibility.zones.has(zone.id);
            return { zone, hidden, shown: !layerHidden && !hidden };
        });
        return {
            key: layer.key, name: layer.name, hidden: layerHidden, count: entries.length,
            shownCount: entries.filter((entry) => entry.shown).length, entries,
        };
    });
}

/**
 * Text of the toolbar button of the small map ("2 Ebenen, 1 Untergruppe, 3 Elemente aus"), null when nothing is hidden
 * beyond the defaults. Only markers and zones of this map count (ids of deleted elements do not).
 */
export function hiddenSummary(visibility, markers, zones) {
    const elements = markers.filter((marker) => visibility.markers.has(marker.id)).length
        + zones.filter((zone) => visibility.zones.has(zone.id)).length;
    const parts = [
        visibility.layerKeys.length > 0 ? `${visibility.layerKeys.length} Ebene(n)` : null,
        visibility.symbols.size > 0 ? `${visibility.symbols.size} Untergruppe(n)` : null,
        elements > 0 ? `${elements} Element(e)` : null,
    ].filter(Boolean);
    return parts.length > 0 ? `${parts.join(', ')} aus` : null;
}
