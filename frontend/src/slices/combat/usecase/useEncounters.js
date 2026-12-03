import { useCallback, useEffect, useState } from 'react';
import {
    createEncounter, createEncounterCategory, deleteEncounter, deleteEncounterCategory, getEncounterCategories,
    getEncounters, updateEncounter,
} from '../framework/api/encounterGateway.js';
import { toEncounterRequest } from './encounterDraft.js';

const NONE = [];
const IDLE = { busy: false, message: '' };

/** Prepared encounters and their categories: load, save, remove. */
export function useEncounters() {
    const [encounters, setEncounters] = useState(NONE);
    const [categories, setCategories] = useState(NONE);
    const [status, setStatus] = useState(IDLE);

    const load = useCallback(async () => {
        const [loadedEncounters, loadedCategories] = await Promise.all([getEncounters(), getEncounterCategories()]);
        setEncounters(Array.isArray(loadedEncounters) ? loadedEncounters : NONE);
        setCategories(Array.isArray(loadedCategories) ? loadedCategories : NONE);
    }, []);

    useEffect(() => {
        load().catch((err) => setStatus({ busy: false, message: err?.message ?? 'Begegnungen nicht geladen.' }));
    }, [load]);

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

    /** New encounter without id, else the change. Loads the list again (sorting, names of category and quest). */
    const save = useCallback((draft) => run(async () => {
        const request = toEncounterRequest(draft);
        const saved = draft.id ? await updateEncounter(draft.id, request) : await createEncounter(request);
        await load();
        return saved;
    }), [run, load]);

    const remove = useCallback((encounter) => {
        if (!window.confirm(`Begegnung "${encounter.name}" löschen?`)) return Promise.resolve(false);
        return run(async () => {
            await deleteEncounter(encounter.id);
            await load();
            return true;
        });
    }, [run, load]);

    const addCategory = useCallback((name) => run(async () => {
        const saved = await createEncounterCategory(name);
        await load();
        return saved;
    }), [run, load]);

    const removeCategory = useCallback((category) => {
        if (!window.confirm(`Kategorie "${category.name}" löschen? Ihre Begegnungen bleiben ohne Kategorie.`)) {
            return Promise.resolve(false);
        }
        return run(async () => {
            await deleteEncounterCategory(category.id);
            await load();
            return true;
        });
    }, [run, load]);

    return { encounters, categories, status, save, remove, addCategory, removeCategory };
}
