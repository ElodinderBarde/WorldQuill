// Flags of the map markers and the request body of a marker.
// Three kinds of flags: the NPC symbols (one letter a ... z, npc/ui/flag/symbols.js), the buildings (key such as
// "taverne", image in public/Flags/Shops or public/Flags/Map) and the special symbols (hidden things, quests;
// public/Flags/Map). The marker stores only the letter or the key.
import { SYMBOL_ICON } from '@/slices/npc/ui/flag/symbols.js';

/** Letter -> name of the NPC symbol. */
export const FLAG_LABELS = {
    a: 'Koch', b: 'Rose', c: 'Engel', d: 'Kuss', e: 'Kerze', f: 'Anker', g: 'Info', h: 'Geschenk', i: 'Geist',
    j: 'Katze', k: 'Spion', l: 'Erleuchtung', m: 'Buch', n: 'Karte', o: 'Drache', p: 'Preis', q: 'Zirkus',
    r: 'Burg', s: 'Grab', t: 'Dämon', u: 'Biss', v: 'Feuer', w: 'Sonne', x: 'Stern', y: 'Idee', z: 'Fahne',
};

export const FLAG_KEYS = Object.keys(FLAG_LABELS);

const BUILDING_IMAGE_FOLDER = '/Flags/Shops/';
const MAP_SYMBOL_FOLDER = '/Flags/Map/';

/** Buildings: key (stored in the marker), name, file in public/Flags/Shops. A new image needs only a new line. */
const SHOP_BUILDINGS = [
    { key: 'badehaus', label: 'Badehaus', file: 'badehaus.Token.webp' },
    { key: 'bank', label: 'Bank', file: 'bank.Token.webp' },
    { key: 'bogner', label: 'Bogner', file: 'bogner.Token.webp' },
    { key: 'buecherei', label: 'Bücherei', file: 'b_cherei.Token.webp' },
    { key: 'einkauf_diverses', label: 'Einkauf (Diverses)', file: 'einkauf_diverses.Token.webp' },
    { key: 'freudenhaus', label: 'Freudenhaus', file: 'freudenhaus.Token.webp' },
    { key: 'friedhof', label: 'Friedhof', file: 'friedhof.Token.webp' },
    { key: 'kaserne', label: 'Kaserne', file: 'kaserne.Token.webp' },
    { key: 'kirche', label: 'Kirche', file: 'kirche.Token.webp' },
    { key: 'kraeuter', label: 'Kräuter', file: 'kr_uter.Token.webp' },
    { key: 'krankenhaus', label: 'Krankenhaus', file: 'krankenhaus.Token.webp' },
    { key: 'lagerhaus', label: 'Lagerhaus', file: 'lagerhaus.Token.webp' },
    { key: 'magische_gegenstaende', label: 'Magische Gegenstände', file: 'magische_gegenst_nde.Token.webp' },
    { key: 'musikgeschaeft', label: 'Musikgeschäft', file: 'musikgesch_ft.Token.webp' },
    { key: 'rathaus', label: 'Rathaus', file: 'rathaus.Token.webp' },
    { key: 'ruestungen', label: 'Rüstungen', file: 'r_stungen.Token.webp' },
    { key: 'schmiede', label: 'Schmiede', file: 'schmiede.Token.webp' },
    { key: 'schneider', label: 'Schneider', file: 'schneider.Token.webp' },
    { key: 'spielhaus', label: 'Spielhaus', file: 'spielhaus.Token.webp' },
    { key: 'stallung', label: 'Stallung', file: 'stallung.Token.webp' },
    { key: 'taverne', label: 'Taverne', file: 'taverne.Token.webp' },
    { key: 'theater', label: 'Theater', file: 'theater.Token.webp' },
];

/** Buildings drawn as SVG (public/Flags/Map), in the style of the round tokens. */
const SVG_BUILDINGS = [
    { key: 'hafen', label: 'Hafen / Schifffahrt', file: 'hafen.svg' },
    { key: 'restaurant', label: 'Restaurant', file: 'restaurant.svg' },
    { key: 'clanhaus', label: 'Clanhaus', file: 'clanhaus.svg' },
    { key: 'arena', label: 'Spektakel / Arena', file: 'arena.svg' },
    // Settlements: for the world map (a double click opens the map of the linked place).
    { key: 'stadt', label: 'Stadt', file: 'stadt.svg' },
    { key: 'dorf', label: 'Dorf', file: 'dorf.svg' },
    { key: 'burg', label: 'Burg / Festung', file: 'burg.svg' },
    { key: 'ruine', label: 'Ruine', file: 'ruine.svg' },
    // Battlemap: a place of its own (kind BATTLEMAP), linked from the place or world map.
    { key: 'battlemap', label: 'Battlemap', file: 'battlemap.svg' },
];

const GENERIC_SHOP_FILE = 'laden.svg';

/**
 * Flags of the shop types (ShopTypeMatch.key, Map Maker stamps hd-shop-*) without an own image: like = key of a
 * building above whose image fits; without like the generic shop sign. An own image later replaces the line.
 */
const SHOP_TYPE_BUILDINGS = [
    { key: 'apotheke', label: 'Apotheke', like: 'kraeuter' },
    { key: 'baeckerei', label: 'Bäckerei' },
    { key: 'barbier', label: 'Barbier', like: 'badehaus' },
    { key: 'bibliothek', label: 'Bibliothek', like: 'buecherei' },
    { key: 'botenhaus', label: 'Botenhaus' },
    { key: 'brauerei', label: 'Brauerei', like: 'taverne' },
    { key: 'buerstenbinder', label: 'Bürstenbinder' },
    { key: 'chauffeure', label: 'Chauffeure', like: 'stallung' },
    { key: 'filzerei', label: 'Filzerei', like: 'schneider' },
    { key: 'gemischwarenladen', label: 'Gemischwarenladen', like: 'einkauf_diverses' },
    { key: 'haustierbedarf', label: 'Haustierbedarf', like: 'stallung' },
    { key: 'infrastruktur', label: 'Infrastruktur' },
    { key: 'instrumente', label: 'Instrumente', like: 'musikgeschaeft' },
    { key: 'juwelier', label: 'Juwelier' },
    { key: 'knoepferei', label: 'Knöpferei', like: 'schneider' },
    { key: 'kraeuterhaus', label: 'Kräuterhaus', like: 'kraeuter' },
    { key: 'kutscher', label: 'Kutscher', like: 'stallung' },
    { key: 'lazarett', label: 'Lazarett', like: 'krankenhaus' },
    { key: 'lebensmittel', label: 'Lebensmittel', like: 'einkauf_diverses' },
    { key: 'lederer', label: 'Lederer' },
    { key: 'lehrtrakt', label: 'Lehrtrakt', like: 'buecherei' },
    { key: 'marktstand', label: 'Marktstand', like: 'einkauf_diverses' },
    { key: 'massagehaus', label: 'Massagehaus', like: 'badehaus' },
    { key: 'mensa', label: 'Mensa', like: 'restaurant' },
    { key: 'metzgerei', label: 'Metzgerei' },
    { key: 'parfuemerie', label: 'Parfümerie' },
    { key: 'pfandleihe', label: 'Pfandleihe', like: 'bank' },
    { key: 'ruestungshaendler', label: 'Rüstungshändler', like: 'ruestungen' },
    { key: 'ruestungsschmied', label: 'Rüstungsschmied', like: 'ruestungen' },
    { key: 'schatzladen', label: 'Schatzladen', like: 'magische_gegenstaende' },
    { key: 'schiffahrt', label: 'Schiffahrt', like: 'hafen' },
    { key: 'schmied', label: 'Schmied', like: 'schmiede' },
    { key: 'schule', label: 'Schule', like: 'buecherei' },
    { key: 'schulhaus', label: 'Schulhaus', like: 'buecherei' },
    { key: 'schuster', label: 'Schuster' },
    { key: 'schwarzmarkt', label: 'Schwarzmarkt' },
    { key: 'seifensieder', label: 'Seifensieder' },
    { key: 'spielhalle', label: 'Spielhalle', like: 'spielhaus' },
    { key: 'stofferei', label: 'Stofferei', like: 'schneider' },
    { key: 'taetowierer', label: 'Tätowierer' },
    { key: 'tierhandel', label: 'Tierhandel', like: 'stallung' },
    { key: 'tinteei', label: 'Tinteei' },
    { key: 'tischler', label: 'Tischler' },
    { key: 'toepferei', label: 'Töpferei' },
    { key: 'trankbrauer', label: 'Trankbrauer', like: 'magische_gegenstaende' },
    { key: 'truhe', label: 'Truhe' },
    { key: 'universitaetstrakt', label: 'Universitätstrakt', like: 'buecherei' },
    { key: 'waffenschmied', label: 'Waffenschmied', like: 'schmiede' },
    { key: 'weinladen', label: 'Weinladen', like: 'taverne' },
    { key: 'werft', label: 'Werft', like: 'hafen' },
    { key: 'wilderei', label: 'Wilderei', like: 'bogner' },
    { key: 'wohnhaus', label: 'Wohnhaus' },
    { key: 'zimmermann', label: 'Zimmermann' },
];

/** Key of the clan house: with a linked clan the map shows the crest of the clan instead of the house. */
export const CLAN_HOUSE_FLAG = 'clanhaus';

const byLabel = (left, right) => left.label.localeCompare(right.label, 'de', { sensitivity: 'base' });

const IMAGE_BUILDINGS = [
    ...SHOP_BUILDINGS.map((building) => ({ ...building, src: BUILDING_IMAGE_FOLDER + building.file })),
    ...SVG_BUILDINGS.map((building) => ({ ...building, src: MAP_SYMBOL_FOLDER + building.file })),
];
const IMAGE_BY_KEY = new Map(IMAGE_BUILDINGS.map((building) => [building.key, building.src]));

export const BUILDING_FLAGS = [
    ...IMAGE_BUILDINGS,
    ...SHOP_TYPE_BUILDINGS.map(({ key, label, like }) => ({
        key, label, src: IMAGE_BY_KEY.get(like) ?? MAP_SYMBOL_FOLDER + GENERIC_SHOP_FILE,
    })),
].sort(byLabel);

/** Special symbols: things only the game master knows (hidden items, quests, hidden places, dangers). */
export const SPECIAL_FLAGS = [
    { key: 'versteckter_gegenstand', label: 'Versteckter Gegenstand', file: 'versteckter_gegenstand.svg' },
    { key: 'quest', label: 'Quest', file: 'quest.svg' },
    { key: 'versteckter_ort', label: 'Versteckter Ort', file: 'versteckter_ort.svg' },
    { key: 'gefahr', label: 'Gefahr / Falle', file: 'gefahr.svg' },
].map((symbol) => ({ ...symbol, src: MAP_SYMBOL_FOLDER + symbol.file }));

const BUILDINGS_BY_KEY = new Map(BUILDING_FLAGS.map((building) => [building.key, building]));
const SPECIALS_BY_KEY = new Map(SPECIAL_FLAGS.map((symbol) => [symbol.key, symbol]));

export const FLAG_KIND = { NONE: 'none', NPC: 'npc', BUILDING: 'building', SPECIAL: 'special' };

export function flagKind(flag) {
    if (!flag) return FLAG_KIND.NONE;
    if (BUILDINGS_BY_KEY.has(flag)) return FLAG_KIND.BUILDING;
    return SPECIALS_BY_KEY.has(flag) ? FLAG_KIND.SPECIAL : FLAG_KIND.NPC;
}

/** Image of the flag, or null for a plain pin (also for an unknown key). */
export function flagIcon(flag) {
    if (!flag) return null;
    return BUILDINGS_BY_KEY.get(flag)?.src ?? SPECIALS_BY_KEY.get(flag)?.src ?? SYMBOL_ICON[flag] ?? null;
}

export function flagLabel(flag) {
    if (!flag) return 'Stecknadel';
    return BUILDINGS_BY_KEY.get(flag)?.label ?? SPECIALS_BY_KEY.get(flag)?.label ?? FLAG_LABELS[flag] ?? flag;
}

/**
 * Fixed colors of the markers (not from the theme: a red pin stays red in every theme). They differ in
 * brightness too, which helps with color blindness. The marker stores the key.
 */
export const MARKER_COLORS = [
    { key: 'red', label: 'Rot', hex: '#e5484d' },
    { key: 'orange', label: 'Orange', hex: '#f76b15' },
    { key: 'yellow', label: 'Gelb', hex: '#ffd60a' },
    { key: 'green', label: 'Grün', hex: '#30a46c' },
    { key: 'teal', label: 'Türkis', hex: '#12a594' },
    { key: 'blue', label: 'Blau', hex: '#3e63dd' },
    { key: 'violet', label: 'Violett', hex: '#8e4ec6' },
    { key: 'white', label: 'Weiss', hex: '#f5f5f5' },
];

const COLORS_BY_KEY = new Map(MARKER_COLORS.map((color) => [color.key, color]));

/** CSS color of the key, or null (theme color) for no or an unknown key. */
export const markerColor = (key) => COLORS_BY_KEY.get(key)?.hex ?? null;

/** Size of the symbols on the map: factor of the base size. Medium is the default (the old size was too small). */
export const ICON_SCALES = [
    { value: 1, label: 'Klein' },
    { value: 1.4, label: 'Mittel' },
    { value: 1.8, label: 'Gross' },
    { value: 2.4, label: 'Sehr gross' },
];
export const DEFAULT_ICON_SCALE = 1.4;

/** Body of POST and PUT: only the fields the backend takes. */
export const toMarkerRequest = (marker) => ({
    x: marker.x,
    y: marker.y,
    label: marker.label,
    flag: marker.flag || null,
    shopId: marker.shopId ?? null,
    npcId: marker.npcId ?? null,
    noteSource: marker.noteSource ?? 'OWN',
    color: marker.color || null,
    clanId: marker.clanId ?? null,
    linkedLocationId: marker.linkedLocationId ?? null,
    layerId: marker.layerId ?? null,
});

/** Short text of the links of a marker: "Shop Anker · NPC Bo · Clan Eisenfaust". */
export function linkText(marker) {
    return [
        marker.shopName ? `Shop ${marker.shopName}` : null,
        marker.npcName ? `NPC ${marker.npcName}` : null,
        marker.clanName ? `Clan ${marker.clanName}` : null,
        marker.linkedLocationName ? `Karte ${marker.linkedLocationName}` : null,
    ].filter(Boolean).join(' · ');
}

// Order, groups and filter of the marker list (large map): buildings, special symbols, NPC symbols, plain pins.

const KIND_ORDER = [FLAG_KIND.BUILDING, FLAG_KIND.SPECIAL, FLAG_KIND.NPC, FLAG_KIND.NONE];
const byText = (left, right) => left.localeCompare(right, 'de', { sensitivity: 'base' });

/** Filter value: kind (all, building, npc) and optional single symbol. */
export const MARKER_FILTER_ALL = { kind: 'all', flag: '', groupId: null };

/** flags (optional): symbols of the chosen filter group (see withFilterGroup). */
export function filterMarkers(markers, filter = MARKER_FILTER_ALL) {
    return markers.filter((marker) => {
        if (filter.kind !== 'all' && flagKind(marker.flag) !== filter.kind) return false;
        if (filter.flags && !filter.flags.includes(marker.flag)) return false;
        return !filter.flag || marker.flag === filter.flag;
    });
}

/** Filter with the symbols of its group; a deleted group no longer filters. */
export function withFilterGroup(filter, groups) {
    const group = filter.groupId == null ? null : groups.find((entry) => entry.id === filter.groupId) ?? null;
    return { ...filter, groupId: group?.id ?? null, groupName: group?.name ?? null, flags: group?.flags ?? null };
}

export const isFiltered = (filter) => filter.kind !== MARKER_FILTER_ALL.kind || filter.flag !== '' || filter.groupId != null;

/** All symbols for the editor of the filter groups, in the groups of the flag picker. */
export const SYMBOL_GROUPS = [
    { title: 'Gebäude', flags: BUILDING_FLAGS.map(({ key, label }) => ({ key, label })) },
    { title: 'Spezial', flags: SPECIAL_FLAGS.map(({ key, label }) => ({ key, label })) },
    { title: 'NPC-Symbole', flags: FLAG_KEYS.map((key) => ({ key, label: FLAG_LABELS[key] })) },
];

/** Markers grouped by symbol: [{ flag, label, kind, markers }] in the order of the list. */
export function groupMarkersBySymbol(markers) {
    const groups = new Map();
    markers.forEach((marker) => {
        const flag = marker.flag || '';
        if (!groups.has(flag)) groups.set(flag, { flag, label: flagLabel(flag), kind: flagKind(flag), markers: [] });
        groups.get(flag).markers.push(marker);
    });
    return [...groups.values()]
        .map((group) => ({ ...group, markers: [...group.markers].sort((a, b) => byText(a.label ?? '', b.label ?? '')) }))
        .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || byText(a.label, b.label));
}

/** Symbols that occur in the markers of the kind, for the second filter: [{ flag, label }]. */
export function symbolOptions(markers, kind = 'all') {
    return groupMarkersBySymbol(filterMarkers(markers, { kind, flag: '' }))
        .filter((group) => group.flag)
        .map((group) => ({ flag: group.flag, label: `${group.label} (${group.markers.length})` }));
}

const PREVIEW_LENGTH = 160;

/** Plain text of the start of a note for the preview: without Markdown signs, at most 160 characters. */
export function noteExcerpt(notes, maxLength = PREVIEW_LENGTH) {
    if (!notes) return '';
    const plain = notes
        .replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (_, title, alias) => alias || title)
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[#>*_`~]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    return plain.length > maxLength ? `${plain.slice(0, maxLength - 1).trimEnd()}…` : plain;
}
