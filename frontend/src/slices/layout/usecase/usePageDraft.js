import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getActiveGrid } from '@/core/ui/layout/gridRegistry.js';
import { downloadJson, lockGrid, readDraftItems, unlockGrid } from '../framework/gridDraft.js';
import { draftFileName, toDraftFile } from './layoutDraft.js';
import { createSignal } from './signal.js';

// TEMPORARY: layout draft on every page (see layoutDraft.js).
const draftActive = createSignal(false);

/** Entry of the settings menu: unlocks the grid of the open page. */
export function useArrangePageDraftEntry() {
    return useMemo(() => ({ id: 'arrange-page-draft', label: 'Seite anordnen (Entwurf)', onSelect: () => draftActive.set(true) }), []);
}

/** State of the draft bar. Leaving the page ends the draft (the next page has its own grid). */
export function usePageDraft() {
    const active = draftActive.use();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [message, setMessage] = useState(null);

    const stop = useCallback(() => {
        if (!draftActive.get()) return;
        const current = getActiveGrid();
        if (current) lockGrid(current.grid, current.options);
        draftActive.set(false);
    }, []);

    useEffect(() => {
        if (!active) return;
        const current = getActiveGrid();
        if (!current) {
            setMessage('Diese Seite hat kein Raster.');
            draftActive.set(false);
            return;
        }
        if (current.grid.getColumn() !== current.options.column) {
            setMessage('Das Fenster ist schmaler als 700 px; die Seite zeigt nur eine Spalte.');
            draftActive.set(false);
            return;
        }
        setMessage(null);
        unlockGrid(current.grid);
    }, [active]);

    // A new page ends the draft of the old one.
    useEffect(() => stop, [pathname, stop]);

    const save = () => {
        const current = getActiveGrid();
        if (!current) return;
        const file = toDraftFile({
            path: pathname,
            columns: current.options.column,
            cellHeight: current.options.cellHeight,
            viewportWidth: window.innerWidth,
            createdAt: new Date().toISOString(),
            items: readDraftItems(current.grid),
        });
        downloadJson(draftFileName(pathname), file);
        setMessage(`Gespeichert als ${draftFileName(pathname)} (Downloads).`);
    };

    // A reload shows the layout of the code again.
    const discard = () => {
        stop();
        navigate(0);
    };

    return { active, message, clearMessage: () => setMessage(null), save, stop, discard };
}
