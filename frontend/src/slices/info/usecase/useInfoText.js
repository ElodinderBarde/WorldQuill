import { useCallback, useEffect, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getInfoText, removeInfoText, updateInfoText } from '../framework/api/infoGateway.js';

const EMPTY_TEXT = { content: '', updatedAt: null, editable: false };

// Every open view of a text (for example the patch notes panel and the versions in the world tree) shows a saved
// change at once: a save hands the new text to all instances of the same key.
const viewsByKey = new Map();
const shareText = (key, text) => viewsByKey.get(key)?.forEach((setText) => setText(text));

/** A text of the operator (for example "In Arbeit"): read for all, edit and remove for ADMIN. */
export function useInfoText(key) {
    const load = useCallback(() => getInfoText(key), [key]);
    const { data, setData, loading, reload } = useResource(load, EMPTY_TEXT);
    const [draft, setDraft] = useState(null);
    const [error, setError] = useState(null);
    const text = data ?? EMPTY_TEXT;

    useEffect(() => {
        const views = viewsByKey.get(key) ?? new Set();
        views.add(setData);
        viewsByKey.set(key, views);
        return () => views.delete(setData);
    }, [key, setData]);

    const save = async () => {
        try {
            shareText(key, await updateInfoText(key, draft));
            setDraft(null);
            setError(null);
        } catch (err) {
            setError(err.message);
        }
    };

    /** Saves a changed text without the form (for example a ticked checkbox). Returns whether it was saved. */
    const saveContent = async (content) => {
        try {
            shareText(key, await updateInfoText(key, content));
            setError(null);
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        }
    };

    const remove = async () => {
        try {
            await removeInfoText(key);
            shareText(key, { ...EMPTY_TEXT, editable: text.editable });
            setError(null);
        } catch (err) {
            setError(err.message);
        }
    };

    return {
        text,
        loading,
        reload,
        editing: draft !== null,
        draft,
        setDraft,
        startEdit: () => setDraft(text.content),
        cancelEdit: () => { setDraft(null); setError(null); },
        save,
        saveContent,
        remove,
        error,
    };
}
