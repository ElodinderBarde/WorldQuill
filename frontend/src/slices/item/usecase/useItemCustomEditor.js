import { useCallback, useState } from 'react';
import { resetItemCustom, setItemCustom, setItemNote } from '../framework/api/itemGateway.js';
import { withSavedCustom } from './itemCustoms.js';

const SAVE_FAILED_MESSAGE = 'Nicht gespeichert.';

/**
 * Own name, own rarity and private note of the current user for an item; updates the loaded list after the save.
 *
 * @param {(update: (entries: Array) => Array) => void} setEntries setter of the list (setData of useResource)
 * @returns {{ save: (item, name: string, rarity: string) => Promise<boolean>, reset: (item) => Promise<boolean>,
 *   saveNote: (item, note: string) => Promise<boolean>, busy: boolean, error: string|null }} true on success
 */
export function useItemCustomEditor(setEntries) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const run = useCallback(async (request) => {
        setBusy(true);
        setError(null);
        try {
            const saved = await request();
            setEntries((entries) => withSavedCustom(Array.isArray(entries) ? entries : [], saved));
            return true;
        } catch (err) {
            setError(err?.message || SAVE_FAILED_MESSAGE);
            return false;
        } finally {
            setBusy(false);
        }
    }, [setEntries]);

    const save = useCallback((item, name, rarity) => run(() => setItemCustom(item.id, { name, rarity })), [run]);
    const reset = useCallback((item) => run(() => resetItemCustom(item.id)), [run]);
    const saveNote = useCallback((item, note) => run(() => setItemNote(item.id, note)), [run]);

    return { save, reset, saveNote, busy, error };
}
