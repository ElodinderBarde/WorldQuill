// The map document (schema version 1) and pure operations on it. The backend stores the document as JSON and checks
// only schemaVersion and the list of layers; this module owns the inner structure. Every operation returns a new
// document and leaves the old one unchanged (undo/redo keeps old states).
//
// Coordinates are meters. The scale (metersPerPixel) only decides how many pixels one meter has at zoom 100 % and in
// the export; it never changes the size of a building. A second grid layer does not change it either.

export const SCHEMA_VERSION = 1;

export const MAP_TYPE = Object.freeze({
    CITY: 'CITY', VILLAGE: 'VILLAGE', RUIN: 'RUIN', BATTLEMAP: 'BATTLEMAP', INTERIOR: 'INTERIOR', CAVE: 'CAVE', WORLD: 'WORLD',
});

export const LAYER_KIND = Object.freeze({ TERRAIN: 'TERRAIN', OBJECTS: 'OBJECTS', GRID: 'GRID', NOTES: 'NOTES' });

export const VISIBILITY = Object.freeze({ VISIBLE: 'VISIBLE', PARTIAL: 'PARTIAL', HIDDEN: 'HIDDEN' });

export const ABOVE_MODE = Object.freeze({ PARTIAL: 'PARTIAL', HIDDEN: 'HIDDEN' });

export const ELEMENT_TYPE = Object.freeze({
    STAMP: 'STAMP', PATH: 'PATH', AREA: 'AREA', STROKE: 'STROKE', NOTE: 'NOTE',
});

/** Role of a line: walls and doors must be lines (not stamps), the later export needs them for line of sight. */
export const PATH_ROLE = Object.freeze({ WALL: 'WALL', DOOR: 'DOOR', WINDOW: 'WINDOW', ROAD: 'ROAD', RIVER: 'RIVER', LINE: 'LINE' });

/** End of a line: ROUND (also a missing field, older documents) or BUTT: square, exactly at the end point. */
export const PATH_CAP = Object.freeze({ ROUND: 'ROUND', BUTT: 'BUTT' });

export const FILL_MODE = Object.freeze({ COLOR: 'COLOR', PATTERN: 'PATTERN', TEXTURE: 'TEXTURE' });

/** BLEND: the stroke makes its own layer transparent (soft with a soft tip), so the layer below shows through. */
/** SOFTEN: blurs what lies below the stroke on the same canvas (soft transitions between areas). */
export const BRUSH_MODE = Object.freeze({ TIP: 'TIP', PATTERN: 'PATTERN', BLEND: 'BLEND', SOFTEN: 'SOFTEN' });

export const isBlendStroke = (element) => element.type === ELEMENT_TYPE.STROKE && element.brush?.mode === BRUSH_MODE.BLEND;

/**
 * Layers grouped for drawing. A blend stroke clears everything below it on the same canvas, so a layer with blend
 * strokes gets a canvas of its own; the other layers share one. The first group also holds the map background,
 * so a blend stroke in the lowest layer never clears the background.
 * Returns [{ isolated, layers }], bottom to top; the first group always exists.
 */
export function drawingGroups(layers) {
    const groups = [{ isolated: false, layers: [] }];
    layers.forEach((layer) => {
        if (layer.elements.some(isBlendStroke)) {
            groups.push({ isolated: true, layers: [layer] });
        } else if (groups.at(-1).isolated) {
            groups.push({ isolated: false, layers: [layer] });
        } else {
            groups.at(-1).layers.push(layer);
        }
    });
    return groups;
}

/** Height levels: sewers -1, ground 0, bridges and upper floors +1 and more. */
export const MIN_LEVEL = -3;
export const MAX_LEVEL = 3;

/** Element types that may lie on a layer kind. Notes are a separate kind and never count for generation. */
const ALLOWED_TYPES = {
    [LAYER_KIND.TERRAIN]: [ELEMENT_TYPE.AREA, ELEMENT_TYPE.STROKE, ELEMENT_TYPE.PATH, ELEMENT_TYPE.STAMP],
    [LAYER_KIND.OBJECTS]: [ELEMENT_TYPE.STAMP, ELEMENT_TYPE.PATH, ELEMENT_TYPE.AREA, ELEMENT_TYPE.STROKE],
    [LAYER_KIND.NOTES]: [ELEMENT_TYPE.NOTE, ELEMENT_TYPE.PATH, ELEMENT_TYPE.STROKE],
    [LAYER_KIND.GRID]: [],
};

export const acceptsElement = (layer, elementType) => (ALLOWED_TYPES[layer.kind] ?? []).includes(elementType);

/** A new layer. grid: only for kind GRID ({ shape, cellM, color, opacity, snap }). */
export function createLayer({ id, name, kind, level = 0, grid = null }) {
    const layer = { id, name, kind, level, visibility: VISIBILITY.VISIBLE, locked: false, roles: 'ALL', elements: [] };
    return kind === LAYER_KIND.GRID ? { ...layer, grid } : layer;
}

/**
 * First document of a new map (result of the wizard).
 * choices: { widthM, heightM, metersPerPixel, background, grid: null | { shape, cellM, color, opacity } }
 * newId: function that returns a new unique id.
 */
export function createDocument(choices, newId) {
    const terrain = createLayer({ id: newId(), name: 'Gelände', kind: LAYER_KIND.TERRAIN });
    const objects = createLayer({ id: newId(), name: 'Objekte', kind: LAYER_KIND.OBJECTS });
    const notes = createLayer({ id: newId(), name: 'Notizen', kind: LAYER_KIND.NOTES });
    const layers = [terrain, objects];
    if (choices.grid) {
        layers.push(createLayer({ id: newId(), name: 'Raster', kind: LAYER_KIND.GRID, grid: { snap: true, ...choices.grid } }));
    }
    layers.push(notes);
    return {
        schemaVersion: SCHEMA_VERSION,
        size: { widthM: choices.widthM, heightM: choices.heightM },
        metersPerPixel: choices.metersPerPixel,
        background: { ...choices.background },
        levels: { active: 0, above: ABOVE_MODE.PARTIAL },
        activeLayerId: objects.id,
        layers,
    };
}

export const findLayer = (document, layerId) => document.layers.find((layer) => layer.id === layerId) ?? null;

export const activeLayer = (document) => findLayer(document, document.activeLayerId) ?? document.layers[0] ?? null;

/** The layer that contains the element, or null. */
export const layerOfElement = (document, elementId) =>
    document.layers.find((layer) => layer.elements.some((element) => element.id === elementId)) ?? null;

export function findElement(document, elementId) {
    const layer = layerOfElement(document, elementId);
    return layer ? layer.elements.find((element) => element.id === elementId) : null;
}

/** All grid layers; the first visible one with snap is the active grid for snapping. */
export const gridLayers = (document) => document.layers.filter((layer) => layer.kind === LAYER_KIND.GRID);

export function snapGrid(document) {
    const layer = gridLayers(document).find((grid) => grid.visibility !== VISIBILITY.HIDDEN && grid.grid?.snap);
    return layer ? layer.grid : null;
}

const mapLayer = (document, layerId, change) => ({
    ...document,
    layers: document.layers.map((layer) => (layer.id === layerId ? change(layer) : layer)),
});

export const setActiveLayer = (document, layerId) => ({ ...document, activeLayerId: layerId });

export function insertLayer(document, layer, index = document.layers.length) {
    const layers = [...document.layers];
    layers.splice(Math.min(Math.max(index, 0), layers.length), 0, layer);
    return { ...document, layers };
}

export function removeLayer(document, layerId) {
    const layers = document.layers.filter((layer) => layer.id !== layerId);
    const activeLayerId = document.activeLayerId === layerId ? (layers.at(-1)?.id ?? null) : document.activeLayerId;
    return { ...document, layers, activeLayerId };
}

/** Changes the given fields of a layer (name, level, visibility, locked, grid). */
export const updateLayer = (document, layerId, fields) => mapLayer(document, layerId, (layer) => ({ ...layer, ...fields }));

/** New order of the layers; ids not in the list keep their relative order at the end. */
export function reorderLayers(document, orderedIds) {
    const byId = new Map(document.layers.map((layer) => [layer.id, layer]));
    const ordered = orderedIds.map((id) => byId.get(id)).filter(Boolean);
    const rest = document.layers.filter((layer) => !orderedIds.includes(layer.id));
    return { ...document, layers: [...ordered, ...rest] };
}

/** Inserts elements into a layer, at index (default: on top). */
export function insertElements(document, layerId, elements, index) {
    return mapLayer(document, layerId, (layer) => {
        const list = [...layer.elements];
        list.splice(index ?? list.length, 0, ...elements);
        return { ...layer, elements: list };
    });
}

/** Replaces elements with the same id (in whatever layer they are). */
export function replaceElements(document, elements) {
    const byId = new Map(elements.map((element) => [element.id, element]));
    return {
        ...document,
        layers: document.layers.map((layer) => (layer.elements.some((element) => byId.has(element.id))
            ? { ...layer, elements: layer.elements.map((element) => byId.get(element.id) ?? element) }
            : layer)),
    };
}

/**
 * Mirrored copies of the stamps (left and right swapped); other elements stay as they are. A stamp has the optional
 * field flipX: true means mirrored, a missing field means not mirrored, so older documents stay valid without migration.
 */
export function mirrorStamps(elements) {
    return elements.map((element) => {
        if (element.type !== ELEMENT_TYPE.STAMP) return element;
        const { flipX, ...rest } = element;
        return flipX ? rest : { ...rest, flipX: true };
    });
}

/** Removes elements by id. Returns { document, removed: [{ layerId, index, element }] } for undo. */
export function removeElements(document, elementIds) {
    const ids = new Set(elementIds);
    const removed = [];
    const layers = document.layers.map((layer) => {
        if (!layer.elements.some((element) => ids.has(element.id))) return layer;
        layer.elements.forEach((element, index) => {
            if (ids.has(element.id)) removed.push({ layerId: layer.id, index, element });
        });
        return { ...layer, elements: layer.elements.filter((element) => !ids.has(element.id)) };
    });
    return { document: { ...document, layers }, removed };
}

/** Puts removed elements back to their old places (reverse of removeElements). */
export function restoreElements(document, removed) {
    return removed.reduce((current, entry) => insertElements(current, entry.layerId, [entry.element], entry.index), document);
}

/** Moves elements inside their layer: +1 one up, -1 one down, Infinity to the top, -Infinity to the bottom. */
export function moveElementsInLayer(document, elementIds, step) {
    const ids = new Set(elementIds);
    return {
        ...document,
        layers: document.layers.map((layer) => {
            if (!layer.elements.some((element) => ids.has(element.id))) return layer;
            const moving = layer.elements.filter((element) => ids.has(element.id));
            const staying = layer.elements.filter((element) => !ids.has(element.id));
            const firstIndex = layer.elements.findIndex((element) => ids.has(element.id));
            const target = Number.isFinite(step)
                ? Math.min(Math.max(firstIndex + step, 0), staying.length)
                : (step > 0 ? staying.length : 0);
            return { ...layer, elements: [...staying.slice(0, target), ...moving, ...staying.slice(target)] };
        }),
    };
}

/** Side of the target element: FRONT puts the moved elements directly over it, BACK directly under it. */
export const DROP_SIDE = Object.freeze({ FRONT: 'FRONT', BACK: 'BACK' });

/**
 * Moves elements next to a target element of the same layer (drawing order), in their current order. Elements of
 * other layers stay where they are: a drop never changes the layer. A target that moves itself changes nothing.
 */
export function moveElementsNextTo(document, elementIds, targetId, side) {
    const ids = new Set(elementIds);
    if (ids.has(targetId)) return document;
    return {
        ...document,
        layers: document.layers.map((layer) => {
            if (!layer.elements.some((element) => element.id === targetId)) return layer;
            const moving = layer.elements.filter((element) => ids.has(element.id));
            if (moving.length === 0) return layer;
            const staying = layer.elements.filter((element) => !ids.has(element.id));
            const targetIndex = staying.findIndex((element) => element.id === targetId);
            const at = side === DROP_SIDE.FRONT ? targetIndex + 1 : targetIndex;
            return { ...layer, elements: [...staying.slice(0, at), ...moving, ...staying.slice(at)] };
        }),
    };
}

/** Number of elements of the map (statistics in the list, load warnings). */
/**
 * Layer directly below that can take all elements of the layer (merge down). null: none, e.g. the grid layer,
 * the lowest layer, or notes over a terrain layer.
 */
export function mergeTarget(document, layerId) {
    const index = document.layers.findIndex((layer) => layer.id === layerId);
    if (index <= 0) return null;
    const layer = document.layers[index];
    const below = document.layers[index - 1];
    if (layer.kind === LAYER_KIND.GRID || below.kind === LAYER_KIND.GRID) return null;
    // Blend strokes would then clear the elements of the layer below.
    if (layer.elements.some(isBlendStroke)) return null;
    return layer.elements.every((element) => acceptsElement(below, element.type)) ? below : null;
}

export const elementCount = (document) => document.layers.reduce((sum, layer) => sum + layer.elements.length, 0);

/** Ids of the assets the map uses (stamps, textures, brush tips, cliff segments), to load them once. */
export function usedAssetIds(document) {
    const ids = new Set();
    document.layers.forEach((layer) => layer.elements.forEach((element) => {
        if (element.assetId != null) ids.add(element.assetId);
        if (element.fill?.textureAssetId != null) ids.add(element.fill.textureAssetId);
        if (element.brush?.assetId != null) ids.add(element.brush.assetId);
        if (element.style?.cliff?.assetId != null) ids.add(element.style.cliff.assetId);
    }));
    return [...ids];
}
