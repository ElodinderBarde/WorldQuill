import { useCallback, useState } from 'react';
import { deleteShop, deleteShops } from '../framework/api/shopGateway.js';
import { deletableShopIds, toggledAllShops, toggledShopId } from './shopTable.js';

const KEEPS_NPCS = 'Bestand, Personal-Zuordnungen, Interieur und Notiz gehen mit, die NPCs bleiben bestehen.';

/**
 * Deleting shops on the shops page: one shop, the checked shops or all shops of the current filter.
 * onRemoved runs after every delete (reload the list, clear the selection).
 */
export function useShopRemoval(onRemoved) {
    const [checked, setChecked] = useState(() => new Set());
    const [busy, setBusy] = useState(false);

    const run = useCallback(async (question, action) => {
        if (!window.confirm(question)) return;
        setBusy(true);
        try {
            const count = await action();
            setChecked(new Set());
            onRemoved();
            alert(count === 1 ? '1 Shop gelöscht.' : `${count} Shops gelöscht.`);
        } catch (err) {
            console.error(err);
            alert(err?.message || 'Das Löschen ist fehlgeschlagen.');
        } finally {
            setBusy(false);
        }
    }, [onRemoved]);

    const removeMany = useCallback((shopIds, question) => run(question,
        () => deleteShops(shopIds).then((result) => result?.count ?? 0)), [run]);

    return {
        checked,
        busy,
        clearChecks: useCallback(() => setChecked(new Set()), []),
        toggle: (shopId) => setChecked((current) => toggledShopId(current, shopId)),
        toggleAll: (entries) => setChecked((current) => toggledAllShops(current, entries)),
        deleteOne: (shop) => run(`Shop «${shop.name}» endgültig löschen? ${KEEPS_NPCS}`,
            () => deleteShop(shop.id).then(() => 1)),
        deleteChecked: () => removeMany([...checked], `${checked.size} Shops endgültig löschen? ${KEEPS_NPCS}`),
        deleteFiltered: (entries) => {
            const shopIds = deletableShopIds(entries);
            return removeMany(shopIds, `Alle ${shopIds.length} Shops des aktuellen Filters endgültig löschen? ${KEEPS_NPCS}`);
        },
    };
}
