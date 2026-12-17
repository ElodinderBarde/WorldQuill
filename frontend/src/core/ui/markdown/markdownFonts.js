// Fonts of the Markdown texts: {Text}(font=fraktur; size=1.5; color=#8b0000). Pure functions.
// Most fonts are system fonts with fallbacks; a computer without the first font shows the next one.
// Great Vibes, Kaushan Script, Courgette and Fraunces come with the app (core/ui/styles/webFonts.css) and look the same everywhere.

export const FONT_GROUP = Object.freeze({
    PLAIN: 'Klar',
    SERIF: 'Mit Serifen',
    SCRIPT: 'Schreibschrift',
    HISTORIC: 'Historisch',
});

export const MARKDOWN_FONTS = Object.freeze([
    { key: 'klar', label: 'Klar', group: FONT_GROUP.PLAIN, family: 'system-ui, Avenir, Helvetica, Arial, sans-serif' },
    { key: 'schreibmaschine', label: 'Schreibmaschine', group: FONT_GROUP.PLAIN, family: "Consolas, 'Courier New', monospace" },
    { key: 'buch', label: 'Buch', group: FONT_GROUP.SERIF, family: "Georgia, 'Palatino Linotype', 'Book Antiqua', serif" },
    { key: 'antiqua', label: 'Antiqua', group: FONT_GROUP.SERIF, family: "Constantia, Garamond, 'EB Garamond', 'Times New Roman', serif" },
    { key: 'titel', label: 'Titel', group: FONT_GROUP.SERIF, family: 'Fraunces, Georgia, serif' },
    { key: 'kalligrafie', label: 'Kalligrafie', group: FONT_GROUP.SCRIPT, family: "'Lucida Calligraphy', 'Monotype Corsiva', 'Apple Chancery', 'Segoe Script', cursive" },
    { key: 'zierschrift', label: 'Zierschrift', group: FONT_GROUP.SCRIPT, family: "'Great Vibes', 'Lucida Calligraphy', cursive" },
    { key: 'schwung', label: 'Schwung', group: FONT_GROUP.SCRIPT, family: "Courgette, 'Segoe Script', cursive" },
    { key: 'pinsel', label: 'Pinsel', group: FONT_GROUP.SCRIPT, family: "'Kaushan Script', 'Segoe Script', cursive" },
    { key: 'handschrift', label: 'Handschrift', group: FONT_GROUP.SCRIPT, family: "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive" },
    { key: 'fraktur', label: 'Fraktur', group: FONT_GROUP.HISTORIC, family: "'Old English Text MT', UnifrakturMaguntia, 'Goudy Text MT', fantasy" },
    { key: 'papyrus', label: 'Papyrus', group: FONT_GROUP.HISTORIC, family: 'Papyrus, fantasy' },
]);

/** [{ group, fonts }] in the order of FONT_GROUP; groups without fonts are left out. */
export const fontsByGroup = (fonts = MARKDOWN_FONTS) => Object.values(FONT_GROUP)
    .map((group) => ({ group, fonts: fonts.filter((font) => font.group === group) }))
    .filter((entry) => entry.fonts.length > 0);

/** Sizes of the dialog (factor of the text size). */
export const FONT_SIZES = Object.freeze(['0.8', '1', '1.25', '1.5', '2', '3']);

const FONT_BY_KEY = new Map(MARKDOWN_FONTS.map((font) => [font.key, font]));
const SIZE = /^(\d{1,2}(?:\.\d{1,2})?)(px|em|rem|%)?$/;
const SIZE_LIMITS = { em: [0.5, 6], rem: [0.5, 6], px: [8, 96], '%': [50, 600] };
// Hex colors and CSS color names only: nothing else may reach the style of the page.
const COLOR = /^(#[0-9a-f]{3}|#[0-9a-f]{6}|[a-z]{3,20})$/i;

export const fontFamilyOf = (key) => FONT_BY_KEY.get(key)?.family ?? null;

/** Valid CSS size or null; a number without unit is a factor of the text size (em). */
export function cssSizeOf(value) {
    const match = SIZE.exec(value ?? '');
    if (!match) return null;
    const unit = match[2] ?? 'em';
    const [min, max] = SIZE_LIMITS[unit];
    const amount = Number(match[1]);
    return amount >= min && amount <= max ? `${amount}${unit}` : null;
}

export const cssColorOf = (value) => (COLOR.test(value ?? '') ? value : null);

/** "font=fraktur; size=1.5; color=red" -> { font, size, color } with only the valid parts; null when nothing is valid. */
export function parseFontOptions(text) {
    const options = {};
    for (const part of text.split(';')) {
        const [rawKey, ...rest] = part.split('=');
        const key = rawKey.trim().toLowerCase();
        const value = rest.join('=').trim();
        if (key === 'font' && fontFamilyOf(value.toLowerCase())) options.font = value.toLowerCase();
        if (key === 'size' && cssSizeOf(value)) options.size = value;
        if (key === 'color' && cssColorOf(value)) options.color = value;
    }
    return Object.keys(options).length > 0 ? options : null;
}

/** Inline style of the options (validated values only). */
export function fontStyleOf({ font, size, color }) {
    const style = {};
    if (fontFamilyOf(font)) style.fontFamily = fontFamilyOf(font);
    if (cssSizeOf(size)) style.fontSize = cssSizeOf(size);
    if (cssColorOf(color)) style.color = color;
    return style;
}

/** { font, size, color } -> "font=...; size=...; color=..." (empty parts left out). */
export const formatFontOptions = ({ font, size, color }) => [
    font ? `font=${font}` : null, size ? `size=${size}` : null, color ? `color=${color}` : null,
].filter(Boolean).join('; ');

const PLACEHOLDER = 'Text';

/** Wraps the selection (or the placeholder "Text", then selected) into {…}(options). */
export function wrapWithFont(state, options) {
    const { text, start, end } = state;
    const inner = text.slice(start, end) || PLACEHOLDER;
    const wrapped = `{${inner}}(${formatFontOptions(options)})`;
    return { text: text.slice(0, start) + wrapped + text.slice(end), start: start + 1, end: start + 1 + inner.length };
}
