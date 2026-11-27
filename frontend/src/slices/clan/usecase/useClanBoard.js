import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getClanById, getClans } from '../framework/api/clanGateway.js';

const EMPTY_LIST = [];

export function useClanBoard() {
    const { data: clans } = useResource(getClans, EMPTY_LIST);
    const [selectedClan, setSelectedClan] = useState(null);

    const refreshClan = useCallback(async (clanId) => {
        if (!clanId) {
            console.warn('refreshClan() aufgerufen ohne gültige ID');
            return;
        }
        setSelectedClan(await getClanById(clanId));
    }, []);

    return { clans: clans ?? EMPTY_LIST, selectedClan, selectClan: setSelectedClan, refreshClan };
}
