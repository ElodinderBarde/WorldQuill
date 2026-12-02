// The grid of the page that is open now. useGridStack registers it; tools outside the page
// (for example the layout draft in the settings menu) find it here.

let activeGrid = null;

/** grid: GridStack instance; options: the options of the page (column count, staticGrid). */
export function registerGrid(grid, options) {
    activeGrid = { grid, options };
}

export function unregisterGrid(grid) {
    if (activeGrid?.grid === grid) activeGrid = null;
}

/** { grid, options } or null when the page has no grid. */
export const getActiveGrid = () => activeGrid;
