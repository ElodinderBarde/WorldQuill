// Shop types and job positions of the admin page (backend: ShopTypeAdminInteractor). Pure helpers, no React.

const GERMAN = 'de';
// Base sensitivity: "Kräuterhaus" and "krauterhaus" are the same, like the backend (Collator PRIMARY, ai_ci).
const sameText = (a, b) => a.localeCompare(b, GERMAN, { sensitivity: 'base' }) === 0;
const normalized = (text) => (text ?? '').trim().toLocaleLowerCase(GERMAN);
const byName = (a, b) => a.name.localeCompare(b.name, GERMAN, { sensitivity: 'base' });

/** Empty catalog before the first load. */
export const EMPTY_CATALOG = { shopTypes: [], positions: [] };

/** Shop types by search text (part of the name) and "without position". */
export function filterShopTypes(shopTypes, { query = '', withoutPosition = false } = {}) {
    const needle = normalized(query);
    return shopTypes.filter((type) => {
        if (withoutPosition && type.positionIds.length > 0) return false;
        return !needle || normalized(type.name).includes(needle);
    });
}

/** Positions of a shop type, sorted by name; unknown ids are skipped. */
export function positionsOf(shopType, positions) {
    if (!shopType) return [];
    const linked = new Set(shopType.positionIds);
    return positions.filter((position) => linked.has(position.id)).sort(byName);
}

/** Positions that the shop type does not hire yet, sorted by name (choices of the add field). */
export function addablePositions(shopType, positions) {
    if (!shopType) return [];
    const linked = new Set(shopType.positionIds);
    return positions.filter((position) => !linked.has(position.id)).sort(byName);
}

/** Position with the typed name (case and accents do not count), or undefined. */
export const findPositionByName = (positions, name) => {
    const typed = (name ?? '').trim();
    return typed ? positions.find((position) => sameText(position.name.trim(), typed)) : undefined;
};

/** Number of shop types per position id. */
export function shopTypeCountByPosition(shopTypes) {
    const counts = new Map();
    shopTypes.forEach((type) => type.positionIds.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1)));
    return counts;
}

/** Text of the usage of a shop type: "3 Läden · 1 Regel", or "unbenutzt". */
export function usageText({ shopCount, ruleCount }) {
    const parts = [];
    if (shopCount > 0) parts.push(`${shopCount} ${shopCount === 1 ? 'Laden' : 'Läden'}`);
    if (ruleCount > 0) parts.push(`${ruleCount} ${ruleCount === 1 ? 'Regel' : 'Regeln'}`);
    return parts.length ? parts.join(' · ') : 'unbenutzt';
}

export const isInUse = ({ shopCount, ruleCount }) => shopCount > 0 || ruleCount > 0;

/**
 * Key of a name for the map stamps, the same rule as the backend (slices/map/usecase/ShopTypeMatch.key): lower case,
 * umlauts as ae/oe/ue/ss, every other sign as one underscore. A stamp matches the type with the same key or a key
 * that starts with the stamp key.
 */
export function stampKey(name) {
    return (name ?? '').toLowerCase()
        .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
}
