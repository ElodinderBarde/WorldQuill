// Places of the map selection, grouped for an overview: by world (only when places of several worlds are listed),
// then by faction, then by kind (cities, villages, other places, battlemaps). Pure functions.

const KIND_ORDER = ['CITY', 'VILLAGE', 'SITE', 'BATTLEMAP'];
const KIND_LABELS = { CITY: 'Städte', VILLAGE: 'Dörfer', SITE: 'Orte', BATTLEMAP: 'Battlemaps' };
export const NO_FACTION = 'Ohne Fraktion';
const byName = (a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' });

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
        const faction = place.factionName ?? NO_FACTION;
        const kind = KIND_ORDER.includes(place.kind) ? place.kind : 'SITE';
        const key = JSON.stringify([world, faction, kind]);
        if (!groups.has(key)) groups.set(key, { world, faction, kind, places: [] });
        groups.get(key).places.push(place);
    });
    const factionOrder = (faction) => (faction === NO_FACTION ? 1 : 0);
    const preferredOrder = (kind) => (preferredKind && kind === preferredKind ? 0 : 1);
    return [...groups.values()]
        .sort((a, b) => preferredOrder(a.kind) - preferredOrder(b.kind)
            || byName(a.world ?? '', b.world ?? '')
            || factionOrder(a.faction) - factionOrder(b.faction) || byName(a.faction, b.faction)
            || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
        .map((group) => ({
            label: [group.world, group.faction, KIND_LABELS[group.kind]].filter(Boolean).join(' · '),
            places: [...group.places].sort((a, b) => byName(a.name, b.name)),
        }));
}
