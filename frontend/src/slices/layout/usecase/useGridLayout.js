import { useCallback, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getGridLayout, resetGridLayout, saveGridLayout } from '../framework/api/layoutGateway.js';
import { applyPositions, readPositions, setArrangeable, showsPageLayout } from '../framework/gridStackLayout.js';
import { mergeLayout, toPositionsById } from './gridLayoutRules.js';

const IDLE = { busy: false, error: null };

/**
 * Layout of a page that the user arranges and stores in the database.
 * The page renders its grid only when ready is true: GridStack reads the positions once, at the start.
 *
 * @param page LAYOUT_PAGE value
 * @param defaultLayout [{ id, x, y, w, h }] of the page
 * @param columns grid width of the page
 * @param gridRef ref of the grid element (GridStack instance in element.gridstack)
 */
export function useGridLayout(page, defaultLayout, columns, gridRef) {
    const load = useCallback(() => getGridLayout(page), [page]);
    const { data, setData, loading } = useResource(load, null);
    const positions = useMemo(() => mergeLayout(defaultLayout, data?.positions, columns), [defaultLayout, data, columns]);
    const [arranging, setArranging] = useState(false);
    const [status, setStatus] = useState(IDLE);

    const grid = () => gridRef.current?.gridstack;

    const finish = () => {
        setArrangeable(grid(), false);
        setArranging(false);
    };

    const run = async (action) => {
        setStatus({ busy: true, error: null });
        try {
            await action();
            setStatus(IDLE);
        } catch (err) {
            setStatus({ busy: false, error: err.message });
        }
    };

    const startArranging = () => {
        if (!grid()) return;
        if (!showsPageLayout(grid(), columns)) {
            setStatus({ busy: false, error: 'Das Fenster ist zu schmal zum Anordnen.' });
            return;
        }
        setStatus(IDLE);
        setArrangeable(grid(), true);
        setArranging(true);
    };

    const save = () => run(async () => {
        setData(await saveGridLayout(page, readPositions(grid())));
        finish();
    });

    const cancel = () => {
        applyPositions(grid(), positions);
        setStatus(IDLE);
        finish();
    };

    const reset = () => {
        if (!window.confirm('Standard-Anordnung wiederherstellen?')) return;
        run(async () => {
            await resetGridLayout(page);
            applyPositions(grid(), toPositionsById(defaultLayout));
            setData({ page, positions: [] });
            finish();
        });
    };

    return {
        ready: !loading,
        positionOf: (id) => positions[id],
        arranging,
        status,
        startArranging,
        save,
        cancel,
        reset,
    };
}
