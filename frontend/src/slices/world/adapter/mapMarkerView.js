// Flags of the map markers and the request body of a marker.
// Three kinds of flags: the NPC symbols (key such as "katze", npc/usecase/npcSymbols.js), the buildings (key such as
// "taverne", image in public/Flags/Shops or public/Flags/Map) and the special symbols (hidden things, quests;
// public/Flags/Map). The marker stores only the key. A fourth kind: own symbols of the user ("eigen:<key>",
// ownMapSymbols.js).
import { SYMBOL_ICON } from '@/slices/npc/ui/flag/symbols.js';
import { NPC_SYMBOLS, symbolKey, symbolLabel } from '@/slices/npc/usecase/npcSymbols.js';
import {
    GENERIC_SHOP_FILE, MAP_BUILDINGS, SHOP_BUILDINGS, SHOP_TYPE_BUILDINGS, SPECIAL_SYMBOLS,
} from '../usecase/buildingFlagCatalog.js';
import { isOwnFlag, ownSymbolFlags, ownSymbolLabel, ownSymbolOf } from './ownMapSymbols.js';

/** NPC symbols for a select: key and name. */
export const NPC_FLAGS = NPC_SYMBOLS.map(({ key, label }) => ({ key, label }));

const BUILDING_IMAGE_FOLDER = '/Flags/Shops/';
const MAP_SYMBOL_FOLDER = '/Flags/Map/';

/** Key of the clan house: with a linked clan the map shows the crest of the clan instead of the house. */
export const CLAN_HOUSE_FLAG = 'clanhaus';

const byLabel = (left, right) => left.label.localeCompare(right.label, 'de', { sensitivity: 'base' });

const IMAGE_BUILDINGS = [
    ...SHOP_BUILDINGS.map((building) => ({ ...building, src: BUILDING_IMAGE_FOLDER + building.file })),
    ...MAP_BUILDINGS.map((building) => ({ ...building, src: MAP_SYMBOL_FOLDER + building.file })),
];
const IMAGE_BY_KEY = new Map(IMAGE_BUILDINGS.map((building) => [building.key, building.src]));

export const BUILDING_FLAGS = [
    ...IMAGE_BUILDINGS,
    ...SHOP_TYPE_BUILDINGS.map(({ key, label, like }) => ({
        key, label, src: IMAGE_BY_KEY.get(like) ?? MAP_SYMBOL_FOLDER + GENERIC_SHOP_FILE,
    })),
].sort(byLabel);

const ownsImage = (flag) => flag.src.split('/').pop().split('.')[0] === flag.key;

/**
 * Flags for a picker: one button per image. Shop types without own image borrow the image of a building; the
 * picker shows only the building whose file has its key. The chosen flag stays, so the form shows it.
 */
export function distinctImageFlags(flags, chosen) {
    const ownerBySrc = new Map();
    flags.forEach((flag) => {
        const owner = ownerBySrc.get(flag.src);
        if (!owner || (!ownsImage(owner) && ownsImage(flag))) ownerBySrc.set(flag.src, flag);
    });
    return flags.filter((flag) => flag.key === chosen || ownerBySrc.get(flag.src) === flag);
}

/** Special symbols: things only the game master knows (hidden items, quests, hidden places, dangers). */
export const SPECIAL_FLAGS = SPECIAL_SYMBOLS.map((symbol) => ({ ...symbol, src: MAP_SYMBOL_FOLDER + symbol.file }));

const BUILDINGS_BY_KEY = new Map(BUILDING_FLAGS.map((building) => [building.key, building]));
const SPECIALS_BY_KEY = new Map(SPECIAL_FLAGS.map((symbol) => [symbol.key, symbol]));

export const FLAG_KIND = { NONE: 'none', NPC: 'npc', BUILDING: 'building', SPECIAL: 'special', OWN: 'own' };

export function flagKind(flag) {
    if (!flag) return FLAG_KIND.NONE;
    if (isOwnFlag(flag)) return FLAG_KIND.OWN;
    if (BUILDINGS_BY_KEY.has(flag)) return FLAG_KIND.BUILDING;
    return SPECIALS_BY_KEY.has(flag) ? FLAG_KIND.SPECIAL : FLAG_KIND.NPC;
}

/** Image of the flag, or null for a plain pin (also for an unknown key). */
export function flagIcon(flag) {
    if (!flag) return null;
    if (isOwnFlag(flag)) return ownSymbolOf(flag)?.src ?? null;
    return BUILDINGS_BY_KEY.get(flag)?.src ?? SPECIALS_BY_KEY.get(flag)?.src ?? SYMBOL_ICON[symbolKey(flag)] ?? null;
}

export function flagLabel(flag) {
    if (!flag) return 'Stecknadel';
    if (isOwnFlag(flag)) return ownSymbolLabel(flag);
    return BUILDINGS_BY_KEY.get(flag)?.label ?? SPECIALS_BY_KEY.get(flag)?.label ?? symbolLabel(flag) ?? flag;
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

/**
 * Size of the symbols on the map: factor of the base size. Medium is the default (the old size was too small).
 * The values stay the same, because the browser stores the chosen value; smaller sizes come before Klein.
 */
export const ICON_SCALES = [
    { value: 0.5, label: 'Winzig' },
    { value: 0.7, label: 'Sehr klein' },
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
    level: marker.level ?? null,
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

const KIND_ORDER = [FLAG_KIND.BUILDING, FLAG_KIND.SPECIAL, FLAG_KIND.OWN, FLAG_KIND.NPC, FLAG_KIND.NONE];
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

const FIXED_SYMBOL_GROUPS = [
    { title: 'Gebäude', flags: BUILDING_FLAGS.map(({ key, label }) => ({ key, label })) },
    { title: 'Spezial', flags: SPECIAL_FLAGS.map(({ key, label }) => ({ key, label })) },
    { title: 'NPC-Symbole', flags: NPC_FLAGS },
];

/** All symbols for the editor of the filter groups, in the groups of the flag picker (own symbols when loaded). */
export function symbolGroups() {
    const own = ownSymbolFlags().map(({ key, label }) => ({ key, label }));
    return own.length === 0 ? FIXED_SYMBOL_GROUPS : [...FIXED_SYMBOL_GROUPS, { title: 'Eigene Symbole', flags: own }];
}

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

/** Classes of an entry in the lists of the large map (markers and zones): selected and highlighted on the map. */
export function listEntryClass(selected, highlighted) {
    return [selected ? 'is-selected' : '', highlighted ? 'is-highlighted' : ''].filter(Boolean).join(' ');
}
