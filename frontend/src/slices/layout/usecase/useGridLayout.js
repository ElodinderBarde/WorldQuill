import { useCallback, useEffect, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getGridLayout, resetGridLayout, saveGridLayout } from '../framework/api/layoutGateway.js';
import { applyPositions, readPositions, setArrangeable, showsPageLayout } from '../framework/gridStackLayout.js';
import { hiddenKey, mergeLayout, positionsToSave, toPositionsById } from './gridLayoutRules.js';

const IDLE = { busy: false, error: null };

/**
 * Layout of a page that the user arranges and stores in the database.
 * The page renders its grid only when ready is true: GridStack reads the positions once, at the start.
 *
 * @param page LAYOUT_PAGE value
 * @param defaultLayout [{ id, x, y, w, h, label }] of the page; label: name in the list "Sichtbar" while arranging
 * @param columns grid width of the page
 * @param gridRef ref of the grid element (GridStack instance in element.gridstack)
 */
export function useGridLayout(page, defaultLayout, columns, gridRef) {
    const load = useCallback(() => getGridLayout(page), [page]);
    const { data, setData, loading } = useResource(load, null);
    const positions = useMemo(() => mergeLayout(defaultLayout, data?.positions, columns), [defaultLayout, data, columns]);
    const [arranging, setArranging] = useState(false);
    const [status, setStatus] = useState(IDLE);
    const gridKey = hiddenKey(positions);

    const grid = () => gridRef.current?.gridstack;

    // Showing or hiding a panel mounts the grid anew; while arranging, the new grid must be movable too.
    useEffect(() => {
        const current = gridRef.current?.gridstack;
        if (arranging && current) setArrangeable(current, true);
    }, [gridKey, arranging, gridRef]);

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
        setData(await saveGridLayout(page, positionsToSave(positions, readPositions(grid()))));
        finish();
    });

    // Stored at once with the current positions: the grid mounts anew and would lose unsaved moves.
    const setVisible = (id, visible) => run(async () => {
        setData(await saveGridLayout(page, positionsToSave(positions, readPositions(grid()), { [id]: visible })));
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
        gridKey,
        panels: defaultLayout.filter((item) => item.label).map((item) => ({ id: item.id, label: item.label, visible: !positions[item.id]?.hidden })),
        setVisible,
        arranging,
        status,
        startArranging,
        save,
        cancel,
        reset,
    };
}
