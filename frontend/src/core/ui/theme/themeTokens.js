// Editable theme settings. Each setting is one CSS variable of core/ui/theme/theme.css.
// The settings dialog is built from this list, so a new setting needs only a new entry here
// (and its default in theme.css).

export const TOKEN_TYPE = {
    COLOR: 'color',
    RANGE: 'range',
    SELECT: 'select',
    IMAGE: 'image',
};

export const THEME_GROUPS = [
    {
        title: 'Seite',
        tokens: [
            { key: 'page-bg-color', label: 'Hintergrundfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#242424' },
            { key: 'page-bg-image', label: 'Hintergrundbild', type: TOKEN_TYPE.IMAGE, defaultValue: 'none' },
            {
                key: 'page-bg-size', label: 'Bildgrösse', type: TOKEN_TYPE.SELECT, defaultValue: 'cover',
                options: [
                    { value: 'cover', label: 'Füllen' },
                    { value: 'contain', label: 'Ganz zeigen' },
                    { value: 'auto', label: 'Originalgrösse' },
                ],
            },
            { key: 'text-color', label: 'Textfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#f0f0f0' },
            { key: 'accent-color', label: 'Akzentfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#646cff' },
            { key: 'accent-text-color', label: 'Text auf Akzent', type: TOKEN_TYPE.COLOR, defaultValue: '#ffffff' },
            {
                key: 'color-scheme', label: 'Bedienelemente', type: TOKEN_TYPE.SELECT, defaultValue: 'dark',
                options: [{ value: 'dark', label: 'Dunkel' }, { value: 'light', label: 'Hell' }],
            },
        ],
    },
    {
        title: 'Grid',
        tokens: [
            { key: 'grid-item-bg-color', label: 'Hintergrund', type: TOKEN_TYPE.COLOR, defaultValue: '#202020' },
            { key: 'grid-item-opacity', label: 'Deckkraft', type: TOKEN_TYPE.RANGE, defaultValue: '0.9', min: 0, max: 1, step: 0.05 },
            { key: 'grid-item-outline-color', label: 'Rahmenfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#555555' },
            { key: 'grid-item-outline-width', label: 'Rahmenbreite', type: TOKEN_TYPE.RANGE, defaultValue: '1px', min: 0, max: 6, step: 1, unit: 'px' },
            { key: 'grid-item-text-color', label: 'Textfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#f0f0f0' },
        ],
    },
    {
        title: 'Buttons',
        tokens: [
            { key: 'button-bg-color', label: 'Hintergrund', type: TOKEN_TYPE.COLOR, defaultValue: '#1a1a1a' },
            { key: 'button-text-color', label: 'Text', type: TOKEN_TYPE.COLOR, defaultValue: '#f0f0f0' },
        ],
    },
    {
        title: 'Flächen und Felder',
        tokens: [
            { key: 'surface-color', label: 'Panels, Dialoge', type: TOKEN_TYPE.COLOR, defaultValue: '#2c2c2c' },
            { key: 'border-color', label: 'Rahmen', type: TOKEN_TYPE.COLOR, defaultValue: '#555555' },
            { key: 'input-bg-color', label: 'Eingabefelder', type: TOKEN_TYPE.COLOR, defaultValue: '#1e1e1e' },
            { key: 'radius', label: 'Eckenradius', type: TOKEN_TYPE.RANGE, defaultValue: '8px', min: 0, max: 20, step: 1, unit: 'px' },
        ],
    },
];

export const THEME_TOKENS = THEME_GROUPS.flatMap((group) => group.tokens);

export const DEFAULT_THEME = Object.fromEntries(THEME_TOKENS.map((token) => [token.key, token.defaultValue]));

export const cssVariableName = (key) => `--rq-${key}`;

/** Ready-made themes. Values that a preset does not set come from DEFAULT_THEME. */
export const THEME_PRESETS = [
    { name: 'Standard', values: {} },
    {
        name: 'Hell',
        values: {
            'page-bg-color': '#f3f4f6', 'text-color': '#1f2937', 'accent-color': '#2563eb', 'color-scheme': 'light',
            'grid-item-bg-color': '#ffffff', 'grid-item-outline-color': '#cbd5e1', 'grid-item-text-color': '#1f2937',
            'button-bg-color': '#e5e7eb', 'button-text-color': '#111827',
            'surface-color': '#ffffff', 'border-color': '#cbd5e1', 'input-bg-color': '#ffffff',
        },
    },
    {
        name: 'Pergament',
        values: {
            'page-bg-color': '#3b2f22', 'text-color': '#2b2116', 'accent-color': '#8b2e16', 'color-scheme': 'light',
            'grid-item-bg-color': '#efe2c4', 'grid-item-opacity': '0.92', 'grid-item-outline-color': '#7a5c37',
            'grid-item-outline-width': '2px', 'grid-item-text-color': '#2b2116',
            'button-bg-color': '#7a5c37', 'button-text-color': '#f7efdc',
            'surface-color': '#efe2c4', 'border-color': '#7a5c37', 'input-bg-color': '#f7efdc', 'radius': '4px',
        },
    },
    {
        name: 'Nacht',
        values: {
            'page-bg-color': '#0b1020', 'text-color': '#dbe4ff', 'accent-color': '#7c9cff',
            'grid-item-bg-color': '#141b33', 'grid-item-opacity': '0.8', 'grid-item-outline-color': '#2e3a66',
            'grid-item-text-color': '#dbe4ff', 'button-bg-color': '#1d2850', 'button-text-color': '#dbe4ff',
            'surface-color': '#141b33', 'border-color': '#2e3a66', 'input-bg-color': '#0f1530', 'radius': '10px',
        },
    },
];
