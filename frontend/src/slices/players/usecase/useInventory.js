import { useCallback, useEffect, useState } from 'react';
import { getItems } from '@/slices/item/framework/api/itemGateway.js';
import {
    addInventoryItem, changeInventoryQuantity, deleteInventoryItem, getInventory, moveInventoryItem,
} from '../framework/api/partyGateway.js';

const NONE = [];

/** Inventory of one holder ({ playerCharacterId } or { partyId }) and the item catalog for new entries. */
export function useInventory(holder) {
    const [entries, setEntries] = useState(NONE);
    const [catalog, setCatalog] = useState(NONE);
    const [message, setMessage] = useState('');
    const holderKey = JSON.stringify(holder ?? null);

    const load = useCallback(() => {
        const current = JSON.parse(holderKey);
        if (!current) return Promise.resolve();
        return getInventory(current).then(setEntries).catch((err) => setMessage(err?.message ?? 'Fehler'));
    }, [holderKey]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { getItems().then((items) => setCatalog(items ?? NONE)).catch(() => setCatalog(NONE)); }, []);

    const run = useCallback(async (action) => {
        setMessage('');
        try {
            await action();
            await load();
        } catch (err) {
            setMessage(err?.message ?? 'Unbekannter Fehler');
        }
    }, [load]);

    return {
        entries,
        catalog,
        message,
        /** text: name of a catalog item (taken from the catalog) or a free text. */
        add: (text, quantity, note) => {
            const item = catalog.find((candidate) => (candidate.itemName ?? candidate.name)?.toLowerCase() === text.trim().toLowerCase());
            return run(() => addInventoryItem({
                ...JSON.parse(holderKey), itemId: item?.id ?? null, customName: item ? null : text.trim(), quantity, note,
            }));
        },
        setQuantity: (entry, quantity) => run(() => changeInventoryQuantity(entry.id, Math.max(0, quantity))),
        give: (entry, target) => run(() => moveInventoryItem(entry.id, target)),
        remove: (entry) => run(() => deleteInventoryItem(entry.id)),
        reload: load,
    };
}
