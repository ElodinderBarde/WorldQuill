import { useCallback, useEffect, useState } from 'react';
import {
    createMapFilterGroup, deleteMapFilterGroup, getMapFilterGroups, updateMapFilterGroup,
} from '../framework/api/mapFilterGroupGateway.js';

const NONE = [];
const IDLE = { busy: false, message: '' };
const byName = (left, right) => left.name.localeCompare(right.name, 'de', { sensitivity: 'base' });

/** Filter groups of the user (saved in the database, the same on every map and every device). */
export function useMapFilterGroups() {
    const [groups, setGroups] = useState(NONE);
    const [status, setStatus] = useState(IDLE);

    useEffect(() => {
        let active = true;
        getMapFilterGroups()
            .then((loaded) => { if (active) setGroups(Array.isArray(loaded) ? loaded : NONE); })
            .catch((err) => { if (active) setStatus({ busy: false, message: err?.message ?? 'Filtergruppen nicht geladen.' }); });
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

    /** New group without id, else the change of the group. */
    const save = useCallback((group) => run(async () => {
        const request = { name: group.name, flags: group.flags };
        const saved = group.id ? await updateMapFilterGroup(group.id, request) : await createMapFilterGroup(request);
        setGroups((current) => [...current.filter((existing) => existing.id !== saved.id), saved].sort(byName));
        return saved;
    }), [run]);

    const remove = useCallback((group) => {
        if (!window.confirm(`Filtergruppe "${group.name}" löschen?`)) return Promise.resolve(false);
        return run(async () => {
            await deleteMapFilterGroup(group.id);
            setGroups((current) => current.filter((existing) => existing.id !== group.id));
            return true;
        });
    }, [run]);

    return { groups, status, save, remove };
}
