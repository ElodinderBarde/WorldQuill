import { useLayoutEffect } from 'react';
import { GridStack } from 'gridstack';

// Most boards use a static 12-column grid. Pages override single options.
export const STATIC_GRID_OPTIONS = {
    column: 12,
    margin: 5,
    cellHeight: 100,
    staticGrid: true,
    disableResize: true,
    disableDrag: true,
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
        return () => {
            // After the cleanup of StrictMode the element is still in the page; after a real unmount it is not.
            setTimeout(() => {
                if (!element.isConnected) grid.destroy(false);
            }, 0);
        };
        // The options are a constant of the page; a re-init on every render would reset the layout.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gridRef]);
}
