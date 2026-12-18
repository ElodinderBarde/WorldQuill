// Places of a place selection, grouped for an overview: by world (only when places of several worlds are listed),
// then by faction, then by kind (cities, villages, hamlets, other places). All battlemaps form one group after the
// factions, so that they do not mix with the places without faction. Pure functions; the one place for the kinds of a
// place (labels, order) that every place list uses.

/** Kinds of a place (PlaceKind of the backend; a site of type HAMLET has the kind HAMLET). */
export const PLACE_KIND = Object.freeze({
    CITY: 'CITY', VILLAGE: 'VILLAGE', HAMLET: 'HAMLET', SITE: 'SITE', BATTLEMAP: 'BATTLEMAP',
});

/** Display order of the kinds. */
export const PLACE_KIND_ORDER = Object.freeze([
    PLACE_KIND.CITY, PLACE_KIND.VILLAGE, PLACE_KIND.HAMLET, PLACE_KIND.SITE, PLACE_KIND.BATTLEMAP,
]);

const GROUP_LABELS = {
    [PLACE_KIND.CITY]: 'Städte',
    [PLACE_KIND.VILLAGE]: 'Dörfer',
    [PLACE_KIND.HAMLET]: 'Weiler',
    [PLACE_KIND.SITE]: 'Andere Orte',
    [PLACE_KIND.BATTLEMAP]: 'Battlemaps',
};
const KIND_NAMES = {
    [PLACE_KIND.CITY]: 'Stadt',
    [PLACE_KIND.VILLAGE]: 'Dorf',
    [PLACE_KIND.HAMLET]: 'Weiler',
    [PLACE_KIND.SITE]: 'Anderer Ort',
    [PLACE_KIND.BATTLEMAP]: 'Battlemap',
};

/** Site type of a hamlet (SiteType of the backend). */
export const HAMLET_SITE_TYPE = 'HAMLET';

export const NO_FACTION = 'Ohne Fraktion';
const byName = (a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' });

/** Heading of a group of places of the kind, for example "Städte". */
export const placeKindGroupLabel = (kind) => GROUP_LABELS[kind] ?? kind;

/** Name of one place of the kind, for example "Stadt"; null for an unknown kind. */
export const placeKindName = (kind) => KIND_NAMES[kind] ?? null;

/** Rank of a kind in lists; unknown kinds after the known ones. */
export const placeKindRank = (kind) => (PLACE_KIND_ORDER.includes(kind) ? PLACE_KIND_ORDER.indexOf(kind) : PLACE_KIND_ORDER.length);

/** Kind of a location of /api/locations (LocationDTO). */
export function placeKindOfLocation(location) {
    if (location.cityName) return PLACE_KIND.CITY;
    if (location.villageName) return PLACE_KIND.VILLAGE;
    if (location.battlemapName) return PLACE_KIND.BATTLEMAP;
    return location.siteType === HAMLET_SITE_TYPE ? PLACE_KIND.HAMLET : PLACE_KIND.SITE;
}

/** Name in a place list: a battlemap shows the place it belongs to. */
export const placeLabel = (place) => (place.parentName ? `${place.name} (${place.parentName})` : place.name);

/**
 * @param places [{ id, name, worldId, kind, factionName, parentName? }]
 * @param worldNames Map worldId -> name
 * @param preferredKind kind whose groups come first (for example BATTLEMAP for a new battlemap), or null
 * @returns [{ label, places }] in display order; places sorted by name inside a group
 */
export function groupPlaces(places, worldNames = new Map(), preferredKind = null) {
    const severalWorlds = new Set(places.map((place) => place.worldId)).size > 1;
    const groups = new Map();
    places.forEach((place) => {
        const world = severalWorlds ? worldNames.get(place.worldId) ?? 'Ohne Welt' : null;
        const kind = PLACE_KIND_ORDER.includes(place.kind) ? place.kind : PLACE_KIND.SITE;
        const faction = kind === PLACE_KIND.BATTLEMAP ? null : place.factionName ?? NO_FACTION;
        const key = JSON.stringify([world, faction, kind]);
        if (!groups.has(key)) groups.set(key, { world, faction, kind, places: [] });
        groups.get(key).places.push(place);
    });
    // Factions by name, then "Ohne Fraktion", then the battlemaps (group without faction).
    const factionOrder = (faction) => {
        if (faction === null) return 2;
        return faction === NO_FACTION ? 1 : 0;
    };
    const preferredOrder = (kind) => (preferredKind && kind === preferredKind ? 0 : 1);
    return [...groups.values()]
        .sort((a, b) => preferredOrder(a.kind) - preferredOrder(b.kind)
            || byName(a.world ?? '', b.world ?? '')
            || factionOrder(a.faction) - factionOrder(b.faction) || byName(a.faction ?? '', b.faction ?? '')
            || placeKindRank(a.kind) - placeKindRank(b.kind))
        .map((group) => ({
            label: [group.world, group.faction, placeKindGroupLabel(group.kind)].filter(Boolean).join(' · '),
            places: [...group.places].sort((a, b) => byName(a.name ?? '', b.name ?? '')),
        }));
}
