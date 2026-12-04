import { useCallback, useState } from 'react';
import { markHidden } from '@/core/usecase/hiddenEntries.js';

const TOGGLE_FAILED_MESSAGE = 'Ausblenden fehlgeschlagen.';

/**
 * Hides a catalog entry for the current user or shows it again, then updates the loaded list.
 *
 * @param {(update: (entries: Array) => Array) => void} setEntries setter of the list (setData of useResource)
 * @param {(id: number, hidden: boolean) => Promise<{ hidden: boolean }>} saveHidden gateway call
 */
export function useHiddenToggle(setEntries, saveHidden) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const toggle = useCallback(async (entry) => {
        setBusy(true);
        setError(null);
        try {
            const saved = await saveHidden(entry.id, !entry.hidden);
            setEntries((entries) => markHidden(Array.isArray(entries) ? entries : [], entry.id, Boolean(saved?.hidden)));
        } catch (err) {
            setError(err?.message || TOGGLE_FAILED_MESSAGE);
        } finally {
            setBusy(false);
        }
    }, [setEntries, saveHidden]);

    return { toggle, busy, error };
}
