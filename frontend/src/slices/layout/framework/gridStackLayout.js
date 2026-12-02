// The only place of this slice that talks to GridStack. The item id is the attribute gs-id (see GridItem).

/**
 * Current positions of all items: [{ id, x, y, w, h }].
 * Read from the nodes, not from grid.save(): save() leaves out w and h when they are 1 (GridStack default),
 * and the backend then receives 0.
 */
export function readPositions(grid) {
    return grid.getGridItems()
        .map((element) => element.gridstackNode)
        .filter((node) => node?.id)
        .map(({ id, x, y, w, h }) => ({ id, x, y, w, h }));
}

/** Moves every item to its position in positionsById; items without an entry stay. */
export function applyPositions(grid, positionsById) {
    grid.batchUpdate(true);
    grid.getGridItems().forEach((element) => {
        const position = positionsById[element.gridstackNode?.id];
        if (position) grid.update(element, { x: position.x, y: position.y, w: position.w, h: position.h });
    });
    grid.batchUpdate(false);
}

export function setArrangeable(grid, arrangeable) {
    grid.enableMove(arrangeable);
    grid.enableResize(arrangeable);
}

/** In the single column of a narrow screen the positions are not the page layout; arranging is off there. */
export const showsPageLayout = (grid, columns) => grid.getColumn() === columns;
