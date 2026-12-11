// Which stamps the generator uses for what. System stamps by their key (fixed by the manifest) or by a key prefix
// (house series of the style "Standard"); own uploads count as dwellings when they are small buildings without a
// building flag. Stamps of the prefix series have the street side at the bottom edge of the picture.

const SYSTEM_PREFIX = 'system-';
/** Own buildings up to this size count as dwellings. */
const MAX_HOUSE_METERS = 16;

export const ROLE = Object.freeze({
    HOUSE: 'HOUSE', FARM: 'FARM', TREE: 'TREE', TREE_GROUP: 'TREE_GROUP', ROCK: 'ROCK', HILL: 'HILL', FIELD: 'FIELD',
    BRIDGE: 'BRIDGE', HARBOUR: 'HARBOUR', WELL: 'WELL', BENCH: 'BENCH', RUBBLE: 'RUBBLE', HEDGE: 'HEDGE',
    ROW_HOUSE: 'ROW_HOUSE', TOWN_HOUSE: 'TOWN_HOUSE',
});

/** Key prefixes of the house series (without "system-"). A role with a series uses only the series when it has one. */
const ROLE_PREFIXES = {
    [ROLE.HOUSE]: 'hd-house-',
    [ROLE.ROW_HOUSE]: 'hd-row-',
    [ROLE.TOWN_HOUSE]: 'hd-long-',
    [ROLE.FARM]: 'hd-farm-',
};

/** Roles that fall back to dwellings when the library has no stamp of their own. */
const FALLBACK = { [ROLE.ROW_HOUSE]: ROLE.HOUSE, [ROLE.TOWN_HOUSE]: ROLE.HOUSE };

const ROLE_KEYS = {
    [ROLE.HOUSE]: ['hd-house-a', 'hd-house-a2', 'house-small', 'house-large', 'house-slate'],
    [ROLE.FARM]: ['hd-windmill', 'barn'],
    [ROLE.TREE]: ['hd-tree', 'hd-tree-small', 'tree-deciduous', 'tree-conifer',
        ...['oak', 'birch', 'fir', 'willow', 'fruit'].flatMap((type) => [1, 2, 3].map((n) => `ls-tree-${type}-${n}`))],
    // Without the orchard (8) and the willows with reeds (9): they belong to farms and shores, not to a forest edge.
    [ROLE.TREE_GROUP]: ['hd-tree-group', 'hd-forest', ...[1, 2, 3, 4, 5, 6, 7].map((n) => `ls-forest-${n}`)],
    [ROLE.ROCK]: ['hd-rock', 'hd-rocks', 'hd-pebbles', 'rock', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `ls-rock-${n}`)],
    // Only the curved cliffs: a straight piece alone looks like a cut-out strip.
    [ROLE.HILL]: ['hd-cliff-arc', 'hd-plateau', 'hill', 'mountain', 'ls-cliff-9', 'ls-cliff-10', 'ls-cliff-11', 'ls-cliff-12', 'ls-cliff-16'],
    [ROLE.FIELD]: ['hd-field'],
    [ROLE.BRIDGE]: ['hd-bridge', 'bridge'],
    [ROLE.HARBOUR]: ['hd-harbour'],
    [ROLE.WELL]: ['well', 'fountain'],
    [ROLE.BENCH]: ['hd-bench'],
    [ROLE.RUBBLE]: ['rubble', 'hd-wall-piece'],
    [ROLE.HEDGE]: ['hd-hedge', 'ls-hedge-wild-straight4'],
    [ROLE.ROW_HOUSE]: [],
    [ROLE.TOWN_HOUSE]: [],
};

/**
 * Flags of buildings with a purpose, in the order the generator builds them (most important first). The flags are the
 * keys of the shop type names (ShopTypeMatch.key in the backend). Shipping and shipyard need water; the generator
 * does not know the shore, so they are not in the lists.
 */
export const PURPOSE_ORDER = {
    VILLAGE: ['taverne', 'schmied', 'kirche', 'gemischwarenladen', 'stallung', 'baeckerei', 'kraeuterhaus', 'friedhof', 'brauerei', 'metzgerei',
        'schulhaus', 'tischler', 'schneider', 'bogner', 'badehaus', 'restaurant', 'lebensmittel', 'schuster', 'toepferei', 'zimmermann', 'barbier',
        'lederer', 'weinladen', 'wilderei', 'tierhandel', 'filzerei', 'apotheke', 'botenhaus', 'kutscher', 'marktstand'],
    CITY: ['rathaus', 'taverne', 'kirche', 'schmied', 'gemischwarenladen', 'bank', 'baeckerei', 'stallung', 'restaurant', 'metzgerei', 'lebensmittel',
        'schneider', 'apotheke', 'ruestungsschmied', 'waffenschmied', 'bogner', 'bibliothek', 'badehaus', 'kraeuterhaus', 'brauerei', 'theater',
        'magische_gegenstaende', 'lazarett', 'kaserne', 'schule', 'juwelier', 'instrumente', 'spielhalle', 'freudenhaus', 'ruestungshaendler',
        'pfandleihe', 'barbier', 'schuster', 'tischler', 'zimmermann', 'toepferei', 'weinladen', 'botenhaus', 'kutscher', 'chauffeure', 'parfuemerie',
        'lederer', 'clanhaus', 'arena', 'friedhof', 'mensa', 'universitaetstrakt', 'lehrtrakt', 'schulhaus', 'trankbrauer', 'schatzladen',
        'tierhandel', 'haustierbedarf', 'taetowierer', 'massagehaus', 'seifensieder', 'tinteei', 'knoepferei', 'stofferei', 'filzerei',
        'buerstenbinder', 'truhe', 'wilderei', 'schwarzmarkt', 'infrastruktur', 'marktstand'],
    RUIN: ['ruine'],
};

/**
 * Older building flags and the shop type flags with the same purpose. A stamp with an older flag (own uploads, the
 * first Standard stamps) serves the newer purpose, and the newer stamps serve older wishes.
 */
export const PURPOSE_ALIASES = Object.freeze({
    kraeuter: ['kraeuterhaus'],
    buecherei: ['bibliothek'],
    musikgeschaeft: ['instrumente'],
    einkauf_diverses: ['gemischwarenladen'],
    ruestungen: ['ruestungsschmied', 'ruestungshaendler'],
    spielhaus: ['spielhalle'],
    krankenhaus: ['lazarett'],
    hafen: ['schiffahrt', 'werft'],
    schmiede: ['schmied', 'waffenschmied'],
});

/** Flags that count as the purpose: the flag, its newer flags and the older flags that lead to it. */
export function purposeGroup(flag) {
    const group = new Set([flag, ...(PURPOSE_ALIASES[flag] ?? [])]);
    Object.entries(PURPOSE_ALIASES)
        .filter(([, newer]) => newer.includes(flag))
        .forEach(([older]) => group.add(older));
    return group;
}

/** Stamp of a numbered series ("system-hd-house-12"); the older "system-hd-house-a" is no series stamp. */
const isSeries = (asset, prefix) => {
    const start = SYSTEM_PREFIX + prefix;
    return Boolean(asset.key?.startsWith(start)) && /^\d+$/.test(asset.key.slice(start.length));
};

const fitsType = (asset, mapType) => asset.mapTypes.length === 0 || asset.mapTypes.includes(mapType);

/** Prefers the wished style; falls back to every style, so a missing stamp in one style does not leave a gap. */
function preferStyle(candidates, style) {
    const styled = candidates.filter((asset) => asset.style === style);
    return styled.length > 0 ? styled : candidates;
}

/** Catalog of the stamps for one generation. */
export function createAssetCatalog(assets, style, mapType) {
    const byKey = new Map(assets.map((asset) => [asset.key, asset]));
    // Only the wished style: a map in the style "Simpel" keeps its own houses instead of the Standard series.
    const series = (role) => {
        const prefix = ROLE_PREFIXES[role];
        return prefix ? assets.filter((asset) => isSeries(asset, prefix) && asset.style === style && fitsType(asset, mapType)) : [];
    };
    const roleAssets = (role) => {
        const own = role === ROLE.HOUSE
            ? assets.filter((asset) => asset.own && asset.section === 'BUILDING' && !asset.buildingFlag && asset.sizeMinMeters <= MAX_HOUSE_METERS)
            : [];
        const seriesAssets = series(role);
        const system = seriesAssets.length > 0 ? seriesAssets : ROLE_KEYS[role].map((key) => byKey.get(SYSTEM_PREFIX + key)).filter(Boolean);
        return preferStyle([...system, ...own], style);
    };
    const roles = new Map(Object.values(ROLE).map((role) => [role, roleAssets(role)]));
    Object.entries(FALLBACK).forEach(([role, fallback]) => {
        if (roles.get(role).length === 0) roles.set(role, roles.get(fallback));
    });
    const facesStreet = (asset) => Object.values(ROLE_PREFIXES).some((prefix) => isSeries(asset, prefix));
    const purpose = (flag) => {
        const group = purposeGroup(flag);
        return preferStyle(assets.filter((asset) => asset.section === 'BUILDING' && group.has(asset.buildingFlag) && fitsType(asset, mapType)), style);
    };
    const flagged = assets.filter((asset) => asset.section === 'BUILDING' && asset.buildingFlag && fitsType(asset, mapType));
    return {
        /** Every stamp the generation may use (the UI loads their pictures for the aspect ratio). */
        candidates: () => [...new Set([...[...roles.values()].flat(), ...flagged])],
        /** Random stamp of a role, or null when the library has none. */
        role: (role, random) => {
            const candidates = roles.get(role);
            return candidates.length > 0 ? random.pick(candidates) : null;
        },
        /** Random building with the flag, or null. */
        purpose: (flag, random) => {
            const candidates = purpose(flag);
            return candidates.length > 0 ? random.pick(candidates) : null;
        },
        hasPurpose: (flag) => purpose(flag).length > 0,
        hasRole: (role) => roles.get(role).length > 0,
        /** True for stamps of a house series: their street side is the bottom edge of the picture. */
        facesStreet,
    };
}
