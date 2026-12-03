import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getNpcDayRoutine, setNpcDayLocation } from '../framework/api/npcGateway.js';

const NO_ROUTINE = [];

/** Daily routine of an NPC: load and change the place of one time of day. */
export function useNpcDayRoutine(npcId) {
    const load = useCallback(() => (npcId ? getNpcDayRoutine(npcId) : NO_ROUTINE), [npcId]);
    const { data, reload } = useResource(load, NO_ROUTINE);
    const [message, setMessage] = useState('');

    const save = async (timeOfDay, locationId, position) => {
        setMessage('');
        try {
            await setNpcDayLocation(npcId, timeOfDay, { locationId, position });
            await reload();
        } catch (err) {
            setMessage(err?.message ?? 'Fehler beim Speichern');
        }
    };

    return { routine: data ?? NO_ROUTINE, message, save };
}
