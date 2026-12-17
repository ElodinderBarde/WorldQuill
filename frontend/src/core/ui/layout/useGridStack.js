import { useLayoutEffect } from 'react';
import { GridStack } from 'gridstack';
import { registerGrid, unregisterGrid } from './gridRegistry.js';

// Below this width (phone, narrow window) a board shows its items one below the other.
export const SINGLE_COLUMN_WIDTH = 700;

/**
 * GridStack switches to one column below SINGLE_COLUMN_WIDTH and back to the page layout above it.
 * columnMax is required: without it GridStack uses 12 columns above the last breakpoint, also on a 100-column page.
 */
export const singleColumnOnNarrowScreens = (columns) => ({
    columnMax: columns,
    breakpoints: [{ w: SINGLE_COLUMN_WIDTH, c: 1 }],
});

const PAGE_COLUMNS = 12;

/**
 * Half of the gap between two panels in px. The theme value --rq-panel-gap overrides the gap on the screen
 * (core/ui/styles/main.css); this value only keeps the GridStack calculations near the default theme (8px gap).
 */
export const PANEL_MARGIN = 4;

// Most boards use a static 12-column grid. Pages override single options.
export const STATIC_GRID_OPTIONS = {
    column: PAGE_COLUMNS,
    margin: PANEL_MARGIN,
    cellHeight: 100,
    staticGrid: true,
    disableResize: true,
    disableDrag: true,
    columnOpts: singleColumnOnNarrowScreens(PAGE_COLUMNS),
};

/**
 * Board that fills the visible height (World, chat): 13 rows of 7vh (91vh) leave room for the navigation and the page frame.
 * The items scroll inside; on a narrow screen they stand one below the other.
 */
export const VIEWPORT_GRID_OPTIONS = {
    ...STATIC_GRID_OPTIONS,
    cellHeight: '7vh',
};

/**
 * Initialises GridStack once on the referenced element and releases it when the page is left.
 *
 * GridStack places the items only once: a second initialisation of the same element (React StrictMode
 * runs every effect twice in development) would place colliding items differently. Therefore an existing
 * grid is reused, and the grid is destroyed only when the element has really left the page.
 * destroy(false) keeps the DOM, because React owns the grid items.
 *
 * @param {React.RefObject<HTMLElement>} gridRef
 * @param {object} options GridStack options
 */
export function useGridStack(gridRef, options = STATIC_GRID_OPTIONS) {
    useLayoutEffect(() => {
        const element = gridRef.current;
        if (!element) return undefined;

        const grid = element.gridstack ?? GridStack.init(options, element);
        registerGrid(grid, options);
        // One column (phone): the panels stand in the page flow (main.css, .gs-1); the row of GridStack gives the order.
        const writeOrder = () => grid.engine.nodes.forEach((node) => { node.el.style.order = String(node.y); });
        const writeOrderLater = () => setTimeout(writeOrder, 0);
        writeOrder();
        grid.on('change added removed', writeOrder);
        window.addEventListener('resize', writeOrderLater);
        return () => {
            window.removeEventListener('resize', writeOrderLater);
            // After the cleanup of StrictMode the element is still in the page; after a real unmount it is not.
            setTimeout(() => {
                if (element.isConnected) return;
                unregisterGrid(grid);
                grid.destroy(false);
            }, 0);
        };
        // The options are a constant of the page; a re-init on every render would reset the layout.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gridRef]);
}
