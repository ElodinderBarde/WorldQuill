// Undo/redo with the command pattern. A command knows how to apply and how to revert itself on a document; both are
// pure functions. The history keeps commands, not documents: a map with thousands of elements stays cheap.

import {
    findLayer, insertElements, insertLayer, moveElementsInLayer, moveElementsNextTo, removeElements, removeLayer, reorderLayers, replaceElements,
    restoreElements, updateLayer,
} from './mapDocument.js';

export const HISTORY_LIMIT = 200;

/** command: { label, apply(document) -> document, revert(document) -> document, mergeKey? } */
export const createHistory = () => ({ past: [], future: [] });

export const canUndo = (history) => history.past.length > 0;
export const canRedo = (history) => history.future.length > 0;
export const undoLabel = (history) => history.past.at(-1)?.label ?? null;
export const redoLabel = (history) => history.future.at(-1)?.label ?? null;

/**
 * Applies the command and records it. Two commands with the same mergeKey in a row (a slider, nudging with the arrow
 * keys) become one step: undo goes back to the state before the first of them.
 */
export function execute(history, document, command) {
    const next = command.apply(document);
    const previous = history.past.at(-1);
    if (command.mergeKey && previous?.mergeKey === command.mergeKey) {
        const merged = { ...command, revert: previous.revert };
        return { history: { past: [...history.past.slice(0, -1), merged], future: [] }, document: next };
    }
    const past = [...history.past, command].slice(-HISTORY_LIMIT);
    return { history: { past, future: [] }, document: next };
}

export function undo(history, document) {
    const command = history.past.at(-1);
    if (!command) return { history, document };
    return {
        history: { past: history.past.slice(0, -1), future: [...history.future, command] },
        document: command.revert(document),
    };
}

export function redo(history, document) {
    const command = history.future.at(-1);
    if (!command) return { history, document };
    return {
        history: { past: [...history.past, command], future: history.future.slice(0, -1) },
        document: command.apply(document),
    };
}

/** Ends merging: the next command with the same mergeKey becomes its own step (e.g. after the mouse is released). */
export function sealLast(history) {
    const last = history.past.at(-1);
    if (!last?.mergeKey) return history;
    return { ...history, past: [...history.past.slice(0, -1), { ...last, mergeKey: null }] };
}

// Commands

export const addElements = (layerId, elements, label = 'Element hinzufügen') => {
    const ids = elements.map((element) => element.id);
    return {
        label,
        apply: (document) => insertElements(document, layerId, elements),
        revert: (document) => removeElements(document, ids).document,
    };
};

/** Removal: the places of the elements are computed on apply, so redo also works after other changes. */
export const deleteElements = (elementIds, label = 'Löschen') => {
    let removed = [];
    return {
        label,
        apply: (document) => {
            const result = removeElements(document, elementIds);
            removed = result.removed;
            return result.document;
        },
        revert: (document) => restoreElements(document, removed),
    };
};

/** Change of elements: before and after are full elements with the same ids. */
export const changeElements = (before, after, label = 'Ändern', mergeKey = null) => ({
    label,
    mergeKey,
    apply: (document) => replaceElements(document, after),
    revert: (document) => replaceElements(document, before),
});

export const addLayer = (layer, index, label = 'Ebene hinzufügen') => ({
    label,
    apply: (document) => ({ ...insertLayer(document, layer, index), activeLayerId: layer.id }),
    revert: (document) => removeLayer(document, layer.id),
});

export const deleteLayer = (layer, index, previousActiveId, label = 'Ebene löschen') => ({
    label,
    apply: (document) => removeLayer(document, layer.id),
    revert: (document) => ({ ...insertLayer(document, layer, index), activeLayerId: previousActiveId }),
});

export const changeLayer = (layerId, before, after, label = 'Ebene ändern', mergeKey = null) => ({
    label,
    mergeKey,
    apply: (document) => updateLayer(document, layerId, after),
    revert: (document) => updateLayer(document, layerId, before),
});

export const reorderLayersCommand = (beforeIds, afterIds, label = 'Ebenen verschieben') => ({
    label,
    apply: (document) => reorderLayers(document, afterIds),
    revert: (document) => reorderLayers(document, beforeIds),
});

/** Change of a top level field of the document (background, levels, size, metersPerPixel). */
export const changeSetting = (key, before, after, label = 'Karte ändern', mergeKey = null) => ({
    label,
    mergeKey,
    apply: (document) => ({ ...document, [key]: after }),
    revert: (document) => ({ ...document, [key]: before }),
});

/**
 * Merge down: the elements of the layer go on top of the layer below (same look), then the layer goes away.
 * Undo takes the elements only out of the layer below; the restored layer keeps its own copy.
 */
export const mergeLayerDown = (layer, below, index, previousActiveId) => {
    const ids = new Set(layer.elements.map((element) => element.id));
    return {
        label: 'Ebenen zusammenführen',
        apply: (document) => ({
            ...removeLayer(insertElements(document, below.id, layer.elements), layer.id),
            activeLayerId: below.id,
        }),
        revert: (document) => {
            const current = findLayer(document, below.id);
            const without = updateLayer(document, below.id, { elements: current.elements.filter((element) => !ids.has(element.id)) });
            return { ...insertLayer(without, layer, index), activeLayerId: previousActiveId };
        },
    };
};

/** Several commands as one step (e.g. paste, or move elements into another layer). */
export const batch = (commands, label) => ({
    label,
    apply: (document) => commands.reduce((current, command) => command.apply(current), document),
    revert: (document) => [...commands].reverse().reduce((current, command) => command.revert(current), document),
});

/** Drawing order inside the layers: step +1 / -1 (one place), Infinity / -Infinity (to the front / back). */
export const reorderElements = (elementIds, step, label = 'Reihenfolge') =>
    orderCommand(elementIds, label, (document) => moveElementsInLayer(document, elementIds, step));

/** Drawing order: the elements go directly over (DROP_SIDE.FRONT) or under (BACK) the target element of their layer. */
export const moveElementsTo = (elementIds, targetId, side, label = 'Reihenfolge ändern') =>
    orderCommand(elementIds, label, (document) => moveElementsNextTo(document, elementIds, targetId, side));

/** Command that changes the order of elements; undo restores the old order of every layer that holds one of them. */
function orderCommand(elementIds, label, move) {
    let orders = new Map();
    return {
        label,
        apply: (document) => {
            const ids = new Set(elementIds);
            orders = new Map(document.layers
                .filter((layer) => layer.elements.some((element) => ids.has(element.id)))
                .map((layer) => [layer.id, layer.elements.map((element) => element.id)]));
            return move(document);
        },
        revert: (document) => ({
            ...document,
            layers: document.layers.map((layer) => {
                const order = orders.get(layer.id);
                if (!order) return layer;
                const position = new Map(order.map((id, index) => [id, index]));
                return { ...layer, elements: [...layer.elements].sort((a, b) => (position.get(a.id) ?? 0) - (position.get(b.id) ?? 0)) };
            }),
        }),
    };
}
