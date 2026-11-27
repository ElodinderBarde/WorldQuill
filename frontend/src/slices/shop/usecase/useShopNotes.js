import { useCallback } from 'react';
import { useNotesDraft } from '@/core/adapter/hooks/useNotesDraft.js';
import { getShopById, updateShopNotes } from '../framework/api/shopGateway.js';

const hasShopId = (shopId) => Boolean(shopId) && shopId !== 'undefined';

/** Notes of one shop: load function and messages differ between board and detail page. */
function useShopNotes(shopId, load, messages) {
    const save = useCallback(async (text) => {
        const updatedShop = await updateShopNotes(shopId, text);
        return updatedShop?.notes || '';
    }, [shopId]);

    const draft = useNotesDraft(load, save);

    const saveWithFeedback = async () => {
        if (!hasShopId(shopId)) return;
        const saved = await draft.save();
        alert(saved ? messages.success : messages.failure);
    };

    return { ...draft, save: saveWithFeedback };
}

const BOARD_MESSAGES = { success: 'Notiz gespeichert!', failure: 'Fehler beim Speichern.' };
const DETAIL_MESSAGES = { success: 'Notiz erfolgreich gespeichert.', failure: 'Fehler beim Speichern der Notiz.' };

/** Shop board: the text comes with the selected shop. */
export function useShopBoardNotes(shop) {
    const initialNotes = shop?.notes || '';
    const load = useCallback(() => initialNotes, [initialNotes]);
    return useShopNotes(shop?.id, load, BOARD_MESSAGES);
}

/** Shop detail page: the text is loaded with GET /api/shops/{id}. */
export function useShopDetailNotes(shopId) {
    const load = useCallback(
        () => (hasShopId(shopId) ? getShopById(shopId).then((shop) => shop?.notes || '') : ''),
        [shopId]
    );
    return useShopNotes(shopId, load, DETAIL_MESSAGES);
}
