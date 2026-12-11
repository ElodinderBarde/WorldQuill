import { useCallback, useEffect, useState } from 'react';
import { getEntitySummary, updateEntitySummary } from '../framework/api/worldGateway.js';

const SUMMARY_TYPES = ['NPC', 'SHOP', 'CLAN', 'QUEST', 'FACTION', 'CITY', 'VILLAGE', 'SITE', 'BATTLEMAP'];

/** Summary of the open entry; every change is saved at once. onChanged: the tree loads again (NPC moved ...). */
export function useEntitySummary(campaignId, entity, onChanged) {
    const [summary, setSummary] = useState(null);
    const [message, setMessage] = useState('');
    const hasSummary = Boolean(campaignId && entity && SUMMARY_TYPES.includes(entity.type));

    useEffect(() => {
        let active = true;
        setSummary(null);
        setMessage('');
        if (!hasSummary) return undefined;
        getEntitySummary(campaignId, entity.type, entity.id)
            .then((loaded) => { if (active) setSummary(loaded); })
            .catch((err) => { if (active) setMessage(err?.message ?? 'Steckbrief konnte nicht geladen werden.'); });
        return () => { active = false; };
    }, [hasSummary, campaignId, entity?.type, entity?.id]);

    const change = useCallback(async (key, value) => {
        setMessage('');
        try {
            setSummary(await updateEntitySummary(campaignId, entity.type, entity.id, { [key]: value }));
            onChanged?.();
        } catch (err) {
            setMessage(err?.message ?? 'Speichern fehlgeschlagen.');
        }
    }, [campaignId, entity?.type, entity?.id, onChanged]);

    return { hasSummary, summary, change, message };
}
