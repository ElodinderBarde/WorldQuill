import { useCallback, useEffect, useMemo, useState } from 'react';

import { splitMaps } from '../adapter/mapConverter.js';
import { copyMap, deleteMap, getMaps, startEditingMap } from '../framework/api/mapGateway.js';

/** List of the maps with the actions of the list page. */
export function useMapList() {
    const [summaries, setSummaries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const reload = useCallback(async () => {
        setLoading(true);
        try {
            setSummaries(await getMaps());
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        reload();
    }, [reload]);

    const lists = useMemo(() => splitMaps(summaries), [summaries]);

    /** Returns the id of the draft to open (existing or new). */
    const editMap = useCallback(async (mapId) => (await startEditingMap(mapId)).summary.id, []);

    const duplicate = useCallback(async (mapId) => {
        const copy = await copyMap(mapId);
        await reload();
        return copy.summary.id;
    }, [reload]);

    const remove = useCallback(async (mapId) => {
        await deleteMap(mapId);
        await reload();
    }, [reload]);

    return { ...lists, loading, error, reload, editMap, duplicate, remove };
}
