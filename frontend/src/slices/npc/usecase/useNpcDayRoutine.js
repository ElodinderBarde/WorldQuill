import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getNpcDayRoutine, setNpcDayLocation } from '../framework/api/npcGateway.js';

const NO_ROUTINE = [];

/** Daily routine of an NPC: load and change the place of one time of day. */
export function useNpcDayRoutine(npcId) {
    const load = useCallback(() => (npcId ? getNpcDayRoutine(npcId) : NO_ROUTINE), [npcId]);
    const { data, reload } = useResource(load, NO_ROUTINE);
    const [message, setMessage] = useState('');

    /** place: { locationId, shopId, markerId, position }; the backend derives the place of a shop or marker. */
    const save = async (timeOfDay, place) => {
        setMessage('');
        try {
            await setNpcDayLocation(npcId, timeOfDay, place);
            await reload();
        } catch (err) {
            setMessage(err?.message ?? 'Fehler beim Speichern');
        }
    };

    return { routine: data ?? NO_ROUTINE, message, save };
}
