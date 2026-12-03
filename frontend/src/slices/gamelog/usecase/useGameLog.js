import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { addGameLogEntry, deleteGameLogEntry, getGameLog, getGameLogStatistics } from '../framework/api/gameLogGateway.js';
import { GAME_LOG_KIND } from './gameLogKinds.js';

const LIST_LIMIT = 200;
const NO_ENTRIES = [];

/** Game log of one world (null: all worlds) with statistics of the last days. */
export function useGameLog(campaignId, days) {
    const loadEntries = useCallback(() => getGameLog(campaignId, LIST_LIMIT), [campaignId]);
    const loadStatistics = useCallback(() => getGameLogStatistics(campaignId, days), [campaignId, days]);
    const entries = useResource(loadEntries, NO_ENTRIES);
    const statistics = useResource(loadStatistics, null);
    const [message, setMessage] = useState('');

    const run = async (action) => {
        setMessage('');
        try {
            await action();
            await Promise.all([entries.reload(), statistics.reload()]);
            return true;
        } catch (err) {
            setMessage(err?.message ?? 'Fehler beim Speichern');
            return false;
        }
    };

    return {
        entries: entries.data ?? NO_ENTRIES,
        statistics: statistics.data,
        message,
        addNote: (text) => run(() => addGameLogEntry({ kind: GAME_LOG_KIND.MANUAL, text, campaignId })),
        remove: (entry) => run(() => deleteGameLogEntry(entry.id)),
    };
}
