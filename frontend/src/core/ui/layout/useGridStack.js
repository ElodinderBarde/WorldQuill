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
 * Initialises GridStack on the referenced element and releases it on unmount.
 * destroy(false) keeps the DOM, because React owns the grid items.
 *
 * @param {React.RefObject<HTMLElement>} gridRef
 * @param {object} options GridStack options
 */
export function useGridStack(gridRef, options = STATIC_GRID_OPTIONS) {
    useLayoutEffect(() => {
        if (!gridRef.current) return undefined;

        const grid = GridStack.init(options, gridRef.current);
        return () => grid.destroy(false);
        // The options are a constant of the page; a re-init on every render would reset the layout.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gridRef]);
}
