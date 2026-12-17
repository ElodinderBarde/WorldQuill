import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { addItemToMarker, getItemsOfMarker, getPlacementsOfItem, removeMarkerItem } from '../framework/api/mapMarkerItemGateway.js';

const NO_ENTRIES = [];

/**
 * Items at markers, read by marker (map) or by item (item board). source: { markerId } or { itemId }.
 * add and remove save at once and reload; an error goes to message.
 */
export function useMarkerItems({ markerId = null, itemId = null }) {
    const load = useCallback(() => {
        if (markerId != null) return getItemsOfMarker(markerId);
        if (itemId != null) return getPlacementsOfItem(itemId);
        return Promise.resolve(NO_ENTRIES);
    }, [markerId, itemId]);
    const { data, loading, reload } = useResource(load, NO_ENTRIES);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState(null);

    const change = useCallback(async (save) => {
        setBusy(true);
        setMessage(null);
        try {
            await save();
            reload();
            return true;
        } catch (err) {
            setMessage(err.message);
            return false;
        } finally {
            setBusy(false);
        }
    }, [reload]);

    return {
        entries: data ?? NO_ENTRIES,
        loading,
        busy,
        message,
        add: (entry) => change(() => addItemToMarker(entry)),
        remove: (id) => change(() => removeMarkerItem(id)),
    };
}
