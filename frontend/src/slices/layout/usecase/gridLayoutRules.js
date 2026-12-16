// Saved layout over the default layout of a page. Pure functions.

function fitsGrid(position, columns) {
    return [position.x, position.y, position.w, position.h].every(Number.isInteger)
        && position.x >= 0 && position.y >= 0 && position.w >= 1 && position.h >= 1
        && position.x + position.w <= columns;
}

/**
 * Position per item id: the saved position where it is valid, else the default.
 * Saved ids that the page no longer has are ignored; new items of the page get their default.
 */
export function mergeLayout(defaultLayout, savedPositions, columns) {
    const savedById = new Map((savedPositions ?? [])
        .filter((position) => fitsGrid(position, columns))
        .map((position) => [position.id, position]));
    return Object.fromEntries(defaultLayout.map((item) => {
        const saved = savedById.get(item.id);
        return [item.id, saved
            ? { ...item, x: saved.x, y: saved.y, w: saved.w, h: saved.h, hidden: Boolean(saved.hidden) }
            : { ...item, hidden: false }];
    }));
}

/** Ids of the hidden items, sorted: also the key of the grid (a change mounts the grid anew). */
export const hiddenKey = (positionsById) => Object.values(positionsById)
    .filter((position) => position.hidden).map((position) => position.id).sort().join(',');

/**
 * Positions to store: every item of the page. read: positions of the shown items from the grid; a hidden item keeps
 * its last position. visibility: { id: true|false } changes the visibility of single items.
 */
export function positionsToSave(positionsById, read, visibility = {}) {
    const readById = new Map(read.map((position) => [position.id, position]));
    return Object.values(positionsById).map((position) => {
        const current = readById.get(position.id) ?? position;
        const hidden = position.id in visibility ? !visibility[position.id] : Boolean(position.hidden);
        return { id: position.id, x: current.x, y: current.y, w: current.w, h: current.h, hidden };
    });
}

export const toPositionsById = (layout) => Object.fromEntries(layout.map((item) => [item.id, item]));
