// Element list of the editor ("Elemente"): rows of the elements of a layer with name, search and type filter,
// and the centre of an element (the view moves there). Pure functions.

import { DROP_SIDE, ELEMENT_TYPE } from './mapDocument.js';
import { pathRole } from './mapLabels.js';
import { elementParts } from './shapes.js';
import { bounds } from './strokes.js';

export const ELEMENT_TYPE_LABEL = Object.freeze({
    [ELEMENT_TYPE.STAMP]: 'Stempel',
    [ELEMENT_TYPE.PATH]: 'Pfad',
    [ELEMENT_TYPE.AREA]: 'Fläche',
    [ELEMENT_TYPE.STROKE]: 'Pinselstrich',
    [ELEMENT_TYPE.NOTE]: 'Notiz',
});

/** Filter value: every type. */
export const ALL_TYPES = '';
const NOTE_PREVIEW_CHARS = 40;
/** Name of the cave element of the rock brush (an area without fill). */
export const CAVE_LABEL = 'Höhle';
/** Name of a cliff path (rock brush, mode "Klippe"). */
export const CLIFF_LABEL = 'Klippe';

/** Name of an element in the list: asset name of a stamp, kind of a path, text of a note, else the type. */
export function elementName(element, assetsById) {
    switch (element.type) {
        case ELEMENT_TYPE.STAMP:
            return assetsById.get(element.assetId)?.name ?? 'Stempel (Asset fehlt)';
        case ELEMENT_TYPE.PATH:
            if (element.style?.cliff) return CLIFF_LABEL;
            return element.style?.role ? `${ELEMENT_TYPE_LABEL.PATH}: ${pathRole(element.style.role).label}` : ELEMENT_TYPE_LABEL.PATH;
        case ELEMENT_TYPE.AREA:
            return element.cave ? CAVE_LABEL : ELEMENT_TYPE_LABEL.AREA;
        case ELEMENT_TYPE.NOTE:
            return (element.text ?? '').trim().slice(0, NOTE_PREVIEW_CHARS) || ELEMENT_TYPE_LABEL.NOTE;
        default:
            return ELEMENT_TYPE_LABEL[element.type] ?? element.type;
    }
}

/** Rows of a layer, top element first (like the layer list): [{ id, type, name, assetId }]. */
export function elementRows(layer, assetsById) {
    const rows = layer.elements.map((element) => ({
        id: element.id, type: element.type, name: elementName(element, assetsById), assetId: element.assetId ?? null,
    }));
    return rows.reverse();
}

/** Rows that contain the search text (name, case ignored) and have the type (ALL_TYPES: every type). */
export function filterRows(rows, search, type) {
    const needle = search.trim().toLowerCase();
    return rows.filter((row) => (type === ALL_TYPES || row.type === type) && (!needle || row.name.toLowerCase().includes(needle)));
}

/** Centre of an element in meters. */
export function elementCenter(element) {
    if (!element.points) return { x: element.x, y: element.y };
    const box = bounds(elementParts(element).flat());
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * New selection after a click on a row. Ctrl toggles the row; Shift adds the rows between the last clicked row
 * (anchor) and this one; a plain click selects only the row. orderedIds: ids of the visible rows in list order.
 */
export function clickSelection({ selection, id, anchorId, orderedIds, ctrl, shift }) {
    if (shift && anchorId != null) {
        const from = orderedIds.indexOf(anchorId);
        const to = orderedIds.indexOf(id);
        if (from >= 0 && to >= 0) {
            const range = orderedIds.slice(Math.min(from, to), Math.max(from, to) + 1);
            return [...new Set([...(ctrl ? selection : []), ...range])];
        }
    }
    if (ctrl) return selection.includes(id) ? selection.filter((entry) => entry !== id) : [...selection, id];
    return [id];
}

/**
 * Rows that move with the row id: all selected visible rows if the row is selected, else only the row. List order.
 * orderedIds: ids of the visible rows in list order; hidden (filtered) and other layers' elements never move.
 */
export function movingIds(orderedIds, selection, id) {
    if (!selection.includes(id)) return [id];
    const selected = new Set(selection);
    return orderedIds.filter((entry) => selected.has(entry));
}

/**
 * New place after a drop of row activeId onto row overId: { ids, targetId, side } for moveElementsTo, null: nothing
 * to do. The list shows the top element first, so a drop further down puts the rows under the target (drawn behind
 * it) and a drop further up puts them over it. With a filter the target is a visible neighbour; hidden rows stay.
 */
export function dropOrder({ orderedIds, selection, activeId, overId }) {
    const ids = movingIds(orderedIds, selection, activeId);
    const from = orderedIds.indexOf(activeId);
    const to = orderedIds.indexOf(overId);
    if (from < 0 || to < 0 || ids.includes(overId)) return null;
    return { ids, targetId: overId, side: to > from ? DROP_SIDE.BACK : DROP_SIDE.FRONT };
}

/** Keyboard move: the rows go one visible place up (direction -1) or down (+1) in the list. null at the list end. */
export function stepOrder({ orderedIds, selection, id, direction }) {
    const ids = movingIds(orderedIds, selection, id);
    const edge = orderedIds.indexOf(direction < 0 ? ids[0] : ids.at(-1));
    const targetId = edge < 0 ? undefined : orderedIds[edge + direction];
    if (targetId === undefined) return null;
    return { ids, targetId, side: direction < 0 ? DROP_SIDE.FRONT : DROP_SIDE.BACK };
}
