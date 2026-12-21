import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getClanById, getClans } from '../framework/api/clanGateway.js';

const EMPTY_LIST = [];

export function useClanBoard() {
    const { data: clans, reload } = useResource(getClans, EMPTY_LIST);
    const [selectedClan, setSelectedClan] = useState(null);

    const refreshClan = useCallback(async (clanId) => {
        if (!clanId) {
            console.warn('refreshClan() aufgerufen ohne gültige ID');
            return;
        }
        setSelectedClan(await getClanById(clanId));
    }, []);

    /** After an edit the list shows the new name; after a delete nothing is selected. */
    const clanChanged = useCallback((changedClan) => {
        reload();
        setSelectedClan(changedClan ?? null);
    }, [reload]);

    /** After a create the list shows the new clan, and the new clan is selected. */
    const clanCreated = useCallback(async (clanId) => {
        reload();
        setSelectedClan(await getClanById(clanId));
    }, [reload]);

    return { clans: clans ?? EMPTY_LIST, selectedClan, selectClan: setSelectedClan, refreshClan, clanChanged, clanCreated };
}
