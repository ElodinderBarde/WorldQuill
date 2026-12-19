import { useEffect, useState } from 'react';
import { apiUrl } from '@/core/framework/http/apiClient.js';
import { INITIAL_THEME } from './initialTheme.js';
import { getStandardThemes } from '@/core/framework/theme/themeGateway.js';

const BACKGROUND_KEY = 'page-bg-image';

// Without backend the choice still offers the initial theme Autumn Leaves.
const OFFLINE_THEMES = [{ id: 'autumn-leaves', name: 'Autumn Leaves', values: INITIAL_THEME }];

/**
 * Stored background of the backend instead of the link of the theme file. Without a stored copy (download
 * not yet done or failed) the link applies.
 */
export function toPreset(theme) {
    if (!theme.backgroundPath) return { id: theme.id, name: theme.name, values: theme.values };
    return { id: theme.id, name: theme.name, values: { ...theme.values, [BACKGROUND_KEY]: apiUrl(theme.backgroundPath) } };
}

/** Ready-made themes of the backend (table standard_theme, source: backend resources/themes). */
export function useStandardThemes() {
    const [themes, setThemes] = useState(OFFLINE_THEMES);

    useEffect(() => {
        let active = true;
        getStandardThemes()
            .then((loaded) => { if (active && loaded?.length) setThemes(loaded.map(toPreset)); })
            .catch(() => {});
        return () => { active = false; };
    }, []);

    return themes;
}
