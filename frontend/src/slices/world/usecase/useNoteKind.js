import { useCallback, useEffect, useState } from 'react';
import { createCategory, getCategories, getNote, setNoteCategory } from '@/slices/notes/framework/api/notesGateway.js';

/** Kind of an own note (category of the user): list, current kind, change, new kind. */
export function useNoteKind(noteId) {
    const [kinds, setKinds] = useState([]);
    const [kindId, setKindId] = useState('');

    useEffect(() => {
        let active = true;
        if (!noteId) return undefined;
        Promise.all([getCategories(), getNote(noteId)])
            .then(([categories, note]) => {
                if (!active) return;
                setKinds(categories ?? []);
                setKindId(note.categoryId == null ? '' : String(note.categoryId));
            })
            .catch((err) => console.error(err));
        return () => { active = false; };
    }, [noteId]);

    const choose = useCallback(async (value) => {
        setKindId(value);
        if (value) await setNoteCategory(noteId, Number(value));
    }, [noteId]);

    const addKind = useCallback(async (name) => {
        const created = await createCategory(name);
        setKinds((current) => [...current, created]);
        await choose(String(created.id));
    }, [choose]);

    return { kinds, kindId, choose, addKind };
}
