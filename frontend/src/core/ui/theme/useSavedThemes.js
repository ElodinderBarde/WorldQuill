import { useCallback, useEffect, useState } from 'react';
import { deleteSavedTheme, getSavedThemes, saveNamedTheme } from '@/core/framework/theme/themeGateway.js';
import { changedValues } from './themeStore.js';

const NONE = [];

/** Own themes of the user in the database; without backend (or login) the list stays empty. */
export function useSavedThemes() {
    const [themes, setThemes] = useState(NONE);
    const [message, setMessage] = useState('');

    const load = useCallback(() => getSavedThemes().then(setThemes).catch(() => setThemes(NONE)), []);
    useEffect(() => { load(); }, [load]);

    const save = useCallback(async (name, theme) => {
        try {
            const saved = await saveNamedTheme(name, changedValues(theme));
            await load();
            setMessage(`Theme "${saved.name}" gespeichert.`);
            return saved;
        } catch (err) {
            setMessage(err?.message ?? 'Theme konnte nicht gespeichert werden.');
            return null;
        }
    }, [load]);

    const remove = useCallback(async (saved) => {
        if (!window.confirm(`Eigenes Theme "${saved.name}" löschen?`)) return;
        await deleteSavedTheme(saved.id).catch((err) => setMessage(err?.message ?? 'Fehler'));
        await load();
    }, [load]);

    return { themes, save, remove, message };
}
