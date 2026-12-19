import { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeContext } from './themeContext.js';
import { DEFAULT_THEME } from './themeTokens.js';
import { INITIAL_THEME } from './initialTheme.js';
import { applyTheme, loadTheme, saveTheme } from './themeStore.js';

/**
 * Holds the theme of the whole app. Every change is applied at once (live) and stored in the browser.
 * Later the theme can also be stored per user in the backend; only loadTheme/saveTheme change then.
 */
export default function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(loadTheme);
    const [storageFull, setStorageFull] = useState(false);

    useEffect(() => {
        applyTheme(theme);
        setStorageFull(!saveTheme(theme));
    }, [theme]);

    const setToken = useCallback((key, value) => setTheme((current) => ({ ...current, [key]: value })), []);
    const applyValues = useCallback((values) => setTheme({ ...DEFAULT_THEME, ...values }), []);
    const reset = useCallback(() => setTheme(INITIAL_THEME), []);

    const value = useMemo(
        () => ({ theme, setToken, applyValues, reset, storageFull }),
        [theme, setToken, applyValues, reset, storageFull],
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
