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
        return [item.id, saved ? { ...item, x: saved.x, y: saved.y, w: saved.w, h: saved.h } : item];
    }));
}

export const toPositionsById = (layout) => Object.fromEntries(layout.map((item) => [item.id, item]));
