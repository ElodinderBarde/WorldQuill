/** Look of the read view of the Markdown editor. */
export const APPEARANCE = { PLAIN: 'plain', PARCHMENT: 'parchment' };

/** Grain of the parchment (CSS class md-parchment--grain-<key>); it scrolls with the text like a scroll. */
export const PARCHMENT_GRAINS = Object.freeze([
    { key: 'none', label: 'Glatt' },
    { key: 'fibres', label: 'Fasern' },
    { key: 'stains', label: 'Flecken' },
    { key: 'marble', label: 'Marmor' },
]);

export const DEFAULT_PARCHMENT = Object.freeze({ enabled: true, grain: 'fibres' });

/** Stored setting with the defaults for missing or unknown values. */
export function parchmentSettingOf(stored) {
    const grain = PARCHMENT_GRAINS.some(({ key }) => key === stored?.grain) ? stored.grain : DEFAULT_PARCHMENT.grain;
    return { enabled: typeof stored?.enabled === 'boolean' ? stored.enabled : DEFAULT_PARCHMENT.enabled, grain };
}
