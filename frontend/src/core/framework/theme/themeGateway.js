import { apiClient } from '@/core/framework/http/apiClient.js';

const THEMES_PATH = '/api/themes';
const STANDARD_THEMES_PATH = '/api/themes/standard';

/** Own themes of the user: [{ id, name, values }]. */
export const getSavedThemes = () => apiClient.get(THEMES_PATH);

/** Saves under the name; an existing theme with this name is replaced. */
export const saveNamedTheme = (name, values) => apiClient.post(THEMES_PATH, { name, values });

export const deleteSavedTheme = (themeId) => apiClient.delete(`${THEMES_PATH}/${themeId}`);

/** Ready-made themes for all users (public): [{ id, name, values, backgroundPath }]. */
export const getStandardThemes = () => apiClient.get(STANDARD_THEMES_PATH);
