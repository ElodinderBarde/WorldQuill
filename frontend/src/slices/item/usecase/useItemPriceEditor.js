import { useCallback, useState } from 'react';
import { resetOwnItemPrice, setOwnItemPrice } from '../framework/api/itemGateway.js';
import { withSavedPrice } from './itemPrices.js';

const SAVE_FAILED_MESSAGE = 'Preis nicht gespeichert.';

/**
 * Own price of the current user for an item; updates the loaded list after the save.
 *
 * @param {(update: (entries: Array) => Array) => void} setEntries setter of the list (setData of useResource)
 * @returns {{ save: (item, priceCopper: number) => Promise<boolean>, reset: (item) => Promise<boolean>,
 *   busy: boolean, error: string|null }} save and reset return true on success
 */
export function useItemPriceEditor(setEntries) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const run = useCallback(async (request) => {
        setBusy(true);
        setError(null);
        try {
            const saved = await request();
            setEntries((entries) => withSavedPrice(Array.isArray(entries) ? entries : [], saved));
            return true;
        } catch (err) {
            setError(err?.message || SAVE_FAILED_MESSAGE);
            return false;
        } finally {
            setBusy(false);
        }
    }, [setEntries]);

    const save = useCallback((item, priceCopper) => run(() => setOwnItemPrice(item.id, priceCopper)), [run]);
    const reset = useCallback((item) => run(() => resetOwnItemPrice(item.id)), [run]);

    return { save, reset, busy, error };
}
