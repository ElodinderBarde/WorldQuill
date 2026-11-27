import { createContext, useContext } from 'react';

export const ThemeContext = createContext(null);

/** Current theme and its setters. Requires ThemeProvider (mounted in comproot). */
export function useTheme() {
    const theme = useContext(ThemeContext);
    if (!theme) throw new Error('useTheme needs a ThemeProvider');
    return theme;
}
