import { useCallback, useEffect, useState } from 'react';
import {
    createMapMarker, deleteMapMarker, getMapMarkers, saveMapMarkerNote, updateMapMarker,
} from '../framework/api/mapMarkerGateway.js';
import { toMarkerRequest } from '../adapter/mapMarkerView.js';

const NONE = [];
const IDLE = { busy: false, message: '' };

const replaced = (markers, marker) => markers.map((existing) => (existing.id === marker.id ? marker : existing));

/**
 * Markers of one map: load, set, change, move, note, remove.
 * @param {{ kind: string, id: number }|null} scope map of the markers (adapter/mapFrames.js); null: no map
 */
export function useMapMarkers(scope) {
    const [markers, setMarkers] = useState(NONE);
    const [status, setStatus] = useState(IDLE);
    // Kind and id as dependencies: a new scope object with the same values must not load again.
    const scopeKind = scope?.kind ?? null;
    const scopeId = scope?.id ?? null;

    useEffect(() => {
        let active = true;
        setMarkers(NONE);
        if (scopeKind == null || scopeId == null) return undefined;
        getMapMarkers({ kind: scopeKind, id: scopeId })
            .then((loaded) => { if (active) setMarkers(Array.isArray(loaded) ? loaded : NONE); })
            .catch((err) => { if (active) setStatus({ busy: false, message: err?.message ?? 'Markierungen nicht geladen.' }); });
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

    const create = useCallback((marker) => run(async () => {
        const saved = await createMapMarker({ kind: scopeKind, id: scopeId }, toMarkerRequest(marker));
        setMarkers((current) => [...current, saved]);
        return saved;
    }), [scopeKind, scopeId, run]);

    const update = useCallback((marker) => run(async () => {
        const saved = await updateMapMarker(marker.id, toMarkerRequest(marker));
        setMarkers((current) => replaced(current, saved));
        return saved;
    }), [run]);

    /** Moves at once on the screen; the server answer replaces the marker afterwards. */
    const move = useCallback((marker, position) => {
        const moved = { ...marker, ...position };
        setMarkers((current) => replaced(current, moved));
        return update(moved);
    }, [update]);

    const saveNote = useCallback((marker, notes) => run(async () => {
        const saved = await saveMapMarkerNote(marker.id, notes);
        setMarkers((current) => replaced(current, saved));
        return saved;
    }), [run]);

    const remove = useCallback((marker) => {
        if (!window.confirm(`Markierung "${marker.label}" mit ihrer Notiz löschen?`)) return Promise.resolve(false);
        return run(async () => {
            await deleteMapMarker(marker.id);
            setMarkers((current) => current.filter((existing) => existing.id !== marker.id));
            return true;
        });
    }, [run]);

    /** A deleted layer: the markers stay, without layer (the database does the same, ON DELETE SET NULL). */
    const forgetLayer = useCallback((layerId) => setMarkers((current) => current.map((marker) => (
        marker.layerId === layerId ? { ...marker, layerId: null } : marker))), []);

    return { markers, status, create, update, move, saveNote, remove, forgetLayer };
}
