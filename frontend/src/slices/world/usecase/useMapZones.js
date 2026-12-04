import { useCallback, useEffect, useState } from 'react';
import { createMapZone, deleteMapZone, getMapZones, updateMapZone } from '../framework/api/mapZoneGateway.js';
import { toZoneRequest } from '../adapter/mapZoneView.js';

const NONE = [];
const IDLE = { busy: false, message: '' };

/**
 * Zones of one map: load, draw, change, remove.
 * @param {{ kind: string, id: number }|null} scope map of the zones (adapter/mapFrames.js); null: no map
 */
export function useMapZones(scope) {
    const [zones, setZones] = useState(NONE);
    const [status, setStatus] = useState(IDLE);
    // Kind and id as dependencies: a new scope object with the same values must not load again.
    const scopeKind = scope?.kind ?? null;
    const scopeId = scope?.id ?? null;

    useEffect(() => {
        let active = true;
        setZones(NONE);
        if (scopeKind == null || scopeId == null) return undefined;
        getMapZones({ kind: scopeKind, id: scopeId })
            .then((loaded) => { if (active) setZones(Array.isArray(loaded) ? loaded : NONE); })
            .catch((err) => { if (active) setStatus({ busy: false, message: err?.message ?? 'Gebiete nicht geladen.' }); });
        return () => { active = false; };
    }, [scopeKind, scopeId]);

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

    const create = useCallback((zone) => run(async () => {
        const saved = await createMapZone({ kind: scopeKind, id: scopeId }, toZoneRequest(zone));
        setZones((current) => [...current, saved]);
        return saved;
    }), [scopeKind, scopeId, run]);

    const update = useCallback((zone) => run(async () => {
        const saved = await updateMapZone(zone.id, toZoneRequest(zone));
        setZones((current) => current.map((existing) => (existing.id === saved.id ? saved : existing)));
        return saved;
    }), [run]);

    const remove = useCallback((zone) => {
        if (!window.confirm(`Gebiet "${zone.name}" löschen?`)) return Promise.resolve(false);
        return run(async () => {
            await deleteMapZone(zone.id);
            setZones((current) => current.filter((existing) => existing.id !== zone.id));
            return true;
        });
    }, [run]);

    /** A deleted layer: the zones stay, without layer (the database does the same, ON DELETE SET NULL). */
    const forgetLayer = useCallback((layerId) => setZones((current) => current.map((zone) => (
        zone.layerId === layerId ? { ...zone, layerId: null } : zone))), []);

    return { zones, status, create, update, remove, forgetLayer };
}
