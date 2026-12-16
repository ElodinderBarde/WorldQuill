/** Look of the read view of the Markdown editor. */
export const APPEARANCE = { PLAIN: 'plain', PARCHMENT: 'parchment' };

/** Grain of the parchment (CSS class md-parchment--grain-<key>); it scrolls with the text like a scroll. */
export const PARCHMENT_GRAINS = Object.freeze([
    { key: 'none', label: 'Glatt' },
    { key: 'fibres', label: 'Fasern' },
    { key: 'stains', label: 'Flecken' },
    { key: 'marble', label: 'Marmor' },
]);

/** Old fonts of the texts; each part has its own switch (CSS class md-old-<key>). */
export const OLD_STYLE_PARTS = Object.freeze([
    { key: 'headings', label: 'Überschriften in Fraktur' },
    { key: 'initial', label: 'Initiale (grosser erster Buchstabe)' },
    { key: 'body', label: 'Fliesstext in Buchschrift' },
]);

export const DEFAULT_PARCHMENT = Object.freeze({
    enabled: true, grain: 'fibres', headings: false, initial: false, body: false, parchmentOnly: true,
});

const BOOLEAN_KEYS = ['enabled', 'headings', 'initial', 'body', 'parchmentOnly'];

/** Stored setting with the defaults for missing or unknown values. */
export function parchmentSettingOf(stored) {
    const grain = PARCHMENT_GRAINS.some(({ key }) => key === stored?.grain) ? stored.grain : DEFAULT_PARCHMENT.grain;
    const flags = Object.fromEntries(BOOLEAN_KEYS.map((key) => [
        key, typeof stored?.[key] === 'boolean' ? stored[key] : DEFAULT_PARCHMENT[key],
    ]));
    return { ...flags, grain };
}

/** CSS classes of the switched-on old fonts; with "only in the parchment" none outside of it. */
export function oldStyleClassNames(setting, inParchment) {
    if (setting.parchmentOnly && !inParchment) return '';
    return OLD_STYLE_PARTS.filter(({ key }) => setting[key]).map(({ key }) => `md-old-${key}`).join(' ');
}
