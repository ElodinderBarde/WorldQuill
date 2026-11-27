import { useCallback, useEffect, useState } from 'react';

/**
 * Holds the editable text of a note and the last saved text.
 * The caller memoizes load and save with useCallback; a new load reference loads again.
 *
 * @param {() => Promise<string>|string} load returns the saved text
 * @param {(text: string) => Promise<string|void>} save returns the saved text, or nothing
 * @returns save() resolves to true on success and false on failure
 */
export function useNotesDraft(load, save) {
    const [text, setText] = useState('');
    const [savedText, setSavedText] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        setLoading(true);

        Promise.resolve()
            .then(load)
            .then((loaded) => {
                if (!active) return;
                setText(loaded ?? '');
                setSavedText(loaded ?? '');
            })
            .catch((err) => console.error('Fehler beim Laden der Notizen:', err))
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => { active = false; };
    }, [load]);

    const saveDraft = useCallback(async () => {
        try {
            const result = await save(text);
            setSavedText(typeof result === 'string' ? result : text);
            return true;
        } catch (err) {
            console.error('Fehler beim Speichern der Notiz:', err);
            return false;
        }
    }, [save, text]);

    return {
        text,
        setText,
        loading,
        isDirty: text !== savedText,
        save: saveDraft,
    };
}
