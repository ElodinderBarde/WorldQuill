import { loadJson, saveJson } from '@/core/framework/storage/localStore.js';
import { DEFAULT_THEME, THEME_TOKENS, cssVariableName } from './themeTokens.js';
import { INITIAL_THEME } from './initialTheme.js';

// The version in the key allows a later change of the format without reading old, incompatible data.
const THEME_STORAGE_KEY = 'rq.theme.v1';

// localStorage holds about 5 MB per site; the data URL of an image is a third larger than the file.
export const MAX_BACKGROUND_FILE_BYTES = 3 * 1024 * 1024;
export const ACCEPTED_BACKGROUND_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/avif,image/svg+xml';

const KNOWN_KEYS = new Set(THEME_TOKENS.map((token) => token.key));

/** Only known keys with text values; unknown or broken entries of older versions are ignored. */
function sanitize(values) {
    if (!values || typeof values !== 'object') return {};
    return Object.fromEntries(Object.entries(values)
        .filter(([key, value]) => KNOWN_KEYS.has(key) && typeof value === 'string'));
}

// Nothing stored (or only the old standard theme, stored as no difference): the initial theme Autumn Leaves.
export function loadTheme() {
    const stored = sanitize(loadJson(THEME_STORAGE_KEY));
    return Object.keys(stored).length === 0 ? INITIAL_THEME : { ...DEFAULT_THEME, ...stored };
}

/** Only the values that differ from the standard theme (stored in the browser and in own themes). */
export const changedValues = (theme) => Object.fromEntries(Object.entries(theme).filter(([key, value]) => DEFAULT_THEME[key] !== value));

/** Values of a saved theme as complete theme; unknown keys of older versions are ignored. */
export const fromSavedValues = (values) => ({ ...DEFAULT_THEME, ...sanitize(values) });

/** Stores only the values that differ from the default. Returns false when the browser storage is full. */
export function saveTheme(theme) {
    const changed = changedValues(theme);
    try {
        localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(changed));
        return true;
    } catch {
        saveJson(THEME_STORAGE_KEY, { ...changed, 'page-bg-image': DEFAULT_THEME['page-bg-image'] });
        return false;
    }
}

/** CSS value of the background image: an image path, URL or data URL becomes url("..."). */
export const toCssImage = (value) => (!value || value === 'none' ? 'none' : `url("${value.replace(/"/g, '%22')}")`);

/** Writes the theme as CSS variables on <html>; all CSS of the app reads them. */
export function applyTheme(theme, root = document.documentElement) {
    for (const token of THEME_TOKENS) {
        const value = theme[token.key] ?? token.defaultValue;
        root.style.setProperty(cssVariableName(token.key), token.key === 'page-bg-image' ? toCssImage(value) : value);
    }
}

/** Theme as JSON file content (export) and back (import). */
export const exportTheme = (theme) => JSON.stringify(theme, null, 2);

export function parseThemeFile(text) {
    return { ...DEFAULT_THEME, ...sanitize(JSON.parse(text)) };
}
