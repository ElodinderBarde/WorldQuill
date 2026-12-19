import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getInfoText, removeInfoText, updateInfoText } from '../framework/api/infoGateway.js';

const EMPTY_TEXT = { content: '', updatedAt: null, editable: false };

/** A text of the operator (for example "In Arbeit"): read for all, edit and remove for ADMIN. */
export function useInfoText(key) {
    const load = useCallback(() => getInfoText(key), [key]);
    const { data, setData, loading, reload } = useResource(load, EMPTY_TEXT);
    const [draft, setDraft] = useState(null);
    const [error, setError] = useState(null);
    const text = data ?? EMPTY_TEXT;

    const save = async () => {
        try {
            setData(await updateInfoText(key, draft));
            setDraft(null);
            setError(null);
        } catch (err) {
            setError(err.message);
        }
    };

    /** Saves a changed text without the form (for example a ticked checkbox). Returns whether it was saved. */
    const saveContent = async (content) => {
        try {
            setData(await updateInfoText(key, content));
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
            setData({ ...EMPTY_TEXT, editable: text.editable });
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
