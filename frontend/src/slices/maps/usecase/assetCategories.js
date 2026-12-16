// Subcategories of the asset library: per section groups (Möbel) with subcategories (Stühle und Bänke).
// An asset stores only the key of its subcategory (map_asset.subcategory); the server checks only the form of the key.
// The system assets get their key in the manifest (backend resources/map-assets/manifest.json).
// Keys of subcategories are unique over all sections.

const group = (key, label, subcategories) => ({
    key, label, subcategories: subcategories.map(([subKey, subLabel]) => ({ key: subKey, label: subLabel })),
});

export const ASSET_CATEGORIES = Object.freeze({
    BUILDING: [
        group('wohnen', 'Wohnen', [['wohnhaeuser', 'Wohnhäuser'], ['hoefe', 'Höfe und Scheunen']]),
        group('gewerbe', 'Gewerbe', [
            ['laeden', 'Läden und Verkauf'], ['werkstaetten', 'Handwerk'], ['gasthaeuser', 'Verpflegung und Unterkunft'],
            ['dienste', 'Dienstleistungen'], ['staende', 'Stände und Zelte'],
        ]),
        group('gemeinwesen', 'Öffentliche Gebäude', [
            ['oeffentlich', 'Verwaltung, Tempel und Schulen'], ['unterhaltung', 'Unterhaltung'],
            ['befestigung', 'Türme und Burgen'], ['ruinen', 'Ruinen'],
        ]),
    ],
    STRUCTURE: [
        group('mauern_tore', 'Mauern und Tore', [['mauern', 'Mauern und Ecktürme'], ['tore', 'Tore und Türen']]),
        group('plaetze', 'Plätze und Wasser', [['brunnen', 'Brunnen und Statuen'], ['bruecken', 'Brücken und Häfen']]),
        group('anlagen', 'Anlagen', [['felder', 'Felder, Übungsplätze und Höhlen']]),
    ],
    DECO: [
        group('pflanzen', 'Pflanzen', [
            ['baeume', 'Bäume und Wälder'], ['totholz', 'Baumstümpfe und Stämme'], ['straeucher', 'Büsche und Blumen'],
            ['hecken', 'Hecken'],
        ]),
        group('gestein', 'Steine', [['felsen', 'Felsen und Steine'], ['truemmer', 'Trümmer']]),
        group('gegenstaende', 'Gegenstände', [
            ['vorraete', 'Fässer, Kisten und Heu'], ['fahrzeuge', 'Wagen und Boote'], ['lagerplatz', 'Lagerfeuer, Bänke und Wegweiser'],
        ]),
    ],
    TERRAIN: [
        group('relief', 'Relief', [['berge', 'Berge und Hügel'], ['klippen', 'Klippen']]),
        group('gelaende_sonst', 'Höhlen und Ufer', [['hoehlen', 'Höhleneingänge'], ['ufer', 'Schilf und Ufer']]),
    ],
    INTERIOR: [
        group('moebel', 'Möbel', [
            ['stuehle', 'Stühle und Bänke'], ['tische', 'Tische'], ['betten', 'Betten'],
            ['schraenke', 'Schränke, Regale und Truhen'], ['theken', 'Theken und Vitrinen'],
        ]),
        group('dekoration', 'Dekoration', [
            ['kerzen', 'Kerzen und Leuchten'], ['vasen', 'Vasen'], ['teppiche', 'Teppiche und Kissen'],
            ['buecher', 'Bücher und Schriftrollen'], ['kult', 'Altäre und Bühnen'], ['spiele', 'Spiele und Wertsachen'],
        ]),
        group('kueche', 'Küche und Essen', [['feuerstellen', 'Feuerstellen und Öfen'], ['geschirr', 'Geschirr'], ['lebensmittel', 'Lebensmittel']]),
        group('lager', 'Lager', [['faesser', 'Fässer, Kisten und Säcke'], ['vorrat', 'Holz, Heu und Tiere']]),
        group('handwerk', 'Handwerk', [
            ['werkstatt', 'Werkstatt'], ['textil', 'Textil'], ['alchemie', 'Alchemie'], ['waffen', 'Waffen und Rüstungen'],
        ]),
        group('pflege', 'Bad und Pflege', [['bad', 'Bad und Pflege']]),
        group('bauteile', 'Bauteile', [['treppen', 'Treppen und Türen']]),
    ],
});

/** Filter values of the library besides a subcategory key. */
export const ALL_CATEGORIES = '';
export const NO_CATEGORY = '-';
const GROUP_PREFIX = 'group:';

export const groupFilter = (groupKey) => `${GROUP_PREFIX}${groupKey}`;

/** Groups of the section; empty for sections without subcategories (textures, brushes). */
export const categoryGroupsOf = (section) => ASSET_CATEGORIES[section] ?? [];

const SUBCATEGORIES = new Map(Object.entries(ASSET_CATEGORIES).flatMap(([section, groups]) => groups.flatMap((entry) => (
    entry.subcategories.map((subcategory) => [subcategory.key, { ...subcategory, section, group: entry }])))));

/** Subcategory with section and group, or null for an unknown key. */
export const subcategoryOf = (key) => SUBCATEGORIES.get(key) ?? null;

/** True when the key is a subcategory of the section. */
export const isSubcategoryOf = (key, section) => subcategoryOf(key)?.section === section;

/** "Möbel › Stühle und Bänke", or null. */
export function subcategoryPath(key) {
    const subcategory = subcategoryOf(key);
    return subcategory ? `${subcategory.group.label} › ${subcategory.label}` : null;
}

/** Filter of the library: all, without (valid) subcategory, a whole group or one subcategory. */
export function matchesCategory(asset, filter) {
    if (filter === ALL_CATEGORIES) return true;
    const subcategory = isSubcategoryOf(asset.subcategory, asset.section) ? subcategoryOf(asset.subcategory) : null;
    if (filter === NO_CATEGORY) return subcategory === null;
    if (filter.startsWith(GROUP_PREFIX)) return subcategory?.group.key === filter.slice(GROUP_PREFIX.length);
    return subcategory?.key === filter;
}
