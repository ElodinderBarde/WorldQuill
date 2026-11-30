// Flags of the map markers and the request body of a marker.
// Two kinds of flags: the NPC symbols (one letter a ... z, npc/ui/flag/symbols.js) and the buildings
// (key such as "taverne", image in public/Flags/Shops). The marker stores only the letter or the key.
import { SYMBOL_ICON } from '@/slices/npc/ui/flag/symbols.js';

/** Letter -> name of the NPC symbol. */
export const FLAG_LABELS = {
    a: 'Koch', b: 'Rose', c: 'Engel', d: 'Kuss', e: 'Kerze', f: 'Anker', g: 'Info', h: 'Geschenk', i: 'Geist',
    j: 'Katze', k: 'Spion', l: 'Erleuchtung', m: 'Buch', n: 'Karte', o: 'Drache', p: 'Preis', q: 'Zirkus',
    r: 'Burg', s: 'Grab', t: 'Dämon', u: 'Biss', v: 'Feuer', w: 'Sonne', x: 'Stern', y: 'Idee', z: 'Fahne',
};

export const FLAG_KEYS = Object.keys(FLAG_LABELS);

const BUILDING_IMAGE_FOLDER = '/Flags/Shops/';

/** Buildings: key (stored in the marker), name, file in public/Flags/Shops. A new image needs only a new line. */
export const BUILDING_FLAGS = [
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

const BUILDINGS_BY_KEY = new Map(BUILDING_FLAGS.map((building) => [building.key, building]));

export const FLAG_KIND = { NONE: 'none', NPC: 'npc', BUILDING: 'building' };

export function flagKind(flag) {
    if (!flag) return FLAG_KIND.NONE;
    return BUILDINGS_BY_KEY.has(flag) ? FLAG_KIND.BUILDING : FLAG_KIND.NPC;
}

/** Image of the flag, or null for a plain pin (also for an unknown key). */
export function flagIcon(flag) {
    if (!flag) return null;
    const building = BUILDINGS_BY_KEY.get(flag);
    if (building) return BUILDING_IMAGE_FOLDER + building.file;
    return SYMBOL_ICON[flag] ?? null;
}

export function flagLabel(flag) {
    if (!flag) return 'Stecknadel';
    return BUILDINGS_BY_KEY.get(flag)?.label ?? FLAG_LABELS[flag] ?? flag;
}

/** Body of POST and PUT: only the fields the backend takes. */
export const toMarkerRequest = (marker) => ({
    x: marker.x,
    y: marker.y,
    label: marker.label,
    flag: marker.flag || null,
    shopId: marker.shopId ?? null,
    npcId: marker.npcId ?? null,
    noteSource: marker.noteSource ?? 'OWN',
});

/** Short text of the links of a marker: "Shop Anker · NPC Bo". */
export function linkText(marker) {
    return [marker.shopName ? `Shop ${marker.shopName}` : null, marker.npcName ? `NPC ${marker.npcName}` : null]
        .filter(Boolean)
        .join(' · ');
}

// Order, groups and filter of the marker list (large map). Buildings first, then NPC symbols, then plain pins.

const KIND_ORDER = [FLAG_KIND.BUILDING, FLAG_KIND.NPC, FLAG_KIND.NONE];
const byText = (left, right) => left.localeCompare(right, 'de', { sensitivity: 'base' });

/** Filter value: kind (all, building, npc) and optional single symbol. */
export const MARKER_FILTER_ALL = { kind: 'all', flag: '' };

export function filterMarkers(markers, filter = MARKER_FILTER_ALL) {
    return markers.filter((marker) => {
        if (filter.kind !== 'all' && flagKind(marker.flag) !== filter.kind) return false;
        return !filter.flag || marker.flag === filter.flag;
    });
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
