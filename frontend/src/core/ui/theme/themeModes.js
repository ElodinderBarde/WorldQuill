// Dark and light standard themes for the theme choice. Pure functions.

export const THEME_MODE = Object.freeze({ DARK: 'dark', LIGHT: 'light' });

// Text color of the default theme (themeTokens.js): a theme without own text color has it.
const DEFAULT_TEXT_COLOR = '#f0f0f0';
// Relative luminance (0 black .. 1 white) above which a text color counts as light.
const LIGHT_TEXT_LUMINANCE = 0.5;
const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const CHANNEL_MAX = 255;
// sRGB to linear light and the weights of the relative luminance (WCAG 2).
const SRGB_LINEAR_LIMIT = 0.04045;
const SRGB_LINEAR_DIVISOR = 12.92;
const SRGB_OFFSET = 0.055;
const SRGB_SCALE = 1.055;
const SRGB_EXPONENT = 2.4;
const LUMINANCE_WEIGHTS = [0.2126, 0.7152, 0.0722];

function luminance(hexColor) {
    const hex = hexColor.slice(1);
    const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    const channels = [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16) / CHANNEL_MAX);
    const linear = channels.map((value) => (value <= SRGB_LINEAR_LIMIT
        ? value / SRGB_LINEAR_DIVISOR
        : ((value + SRGB_OFFSET) / SRGB_SCALE) ** SRGB_EXPONENT));
    return linear.reduce((sum, value, index) => sum + value * LUMINANCE_WEIGHTS[index], 0);
}

/** Light text means a dark theme. A missing or unreadable text color counts as the default (dark theme). */
export function themeModeOf(values) {
    const text = values?.['text-color'];
    const color = typeof text === 'string' && HEX_COLOR.test(text.trim()) ? text.trim() : DEFAULT_TEXT_COLOR;
    return luminance(color) > LIGHT_TEXT_LUMINANCE ? THEME_MODE.DARK : THEME_MODE.LIGHT;
}

/** Standard themes in two groups, each in the order of the backend: { dark: [...], light: [...] }. */
export function themesByMode(themes) {
    return {
        dark: themes.filter((theme) => themeModeOf(theme.values) === THEME_MODE.DARK),
        light: themes.filter((theme) => themeModeOf(theme.values) === THEME_MODE.LIGHT),
    };
}
