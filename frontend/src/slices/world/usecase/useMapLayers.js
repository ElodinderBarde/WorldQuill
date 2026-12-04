import { useCallback, useEffect, useState } from 'react';
import { createMapLayer, deleteMapLayer, getMapLayers, updateMapLayer } from '../framework/api/mapLayerGateway.js';

const NONE = [];
const IDLE = { busy: false, message: '' };
const byName = (left, right) => left.name.localeCompare(right.name, 'de', { sensitivity: 'base' });

/** Layers of the map of the user (saved in the database, the same on every map and every device). */
export function useMapLayers() {
    const [layers, setLayers] = useState(NONE);
    const [status, setStatus] = useState(IDLE);

    useEffect(() => {
        let active = true;
        getMapLayers()
            .then((loaded) => { if (active) setLayers(Array.isArray(loaded) ? loaded : NONE); })
            .catch((err) => { if (active) setStatus({ busy: false, message: err?.message ?? 'Ebenen nicht geladen.' }); });
        return () => { active = false; };
    }, []);

    const run = useCallback(async (action) => {
        setStatus({ busy: true, message: '' });
        try {
            const result = await action();
            setStatus(IDLE);
            return result;
        } catch (err) {
            setStatus({ busy: false, message: err?.message ?? 'Speichern fehlgeschlagen.' });
            return null;
        }
    }, []);

    /** New layer without id, else the new name of the layer. */
    const save = useCallback((layer) => run(async () => {
        const request = { name: layer.name };
        const saved = layer.id ? await updateMapLayer(layer.id, request) : await createMapLayer(request);
        setLayers((current) => [...current.filter((existing) => existing.id !== saved.id), saved].sort(byName));
        return saved;
    }), [run]);

    const remove = useCallback((layer) => {
        if (!window.confirm(`Ebene "${layer.name}" löschen? Ihre Markierungen und Gebiete bleiben, ohne Ebene.`)) {
            return Promise.resolve(false);
        }
        return run(async () => {
            await deleteMapLayer(layer.id);
            setLayers((current) => current.filter((existing) => existing.id !== layer.id));
            return true;
        });
    }, [run]);

    return { layers, status, save, remove };
}
