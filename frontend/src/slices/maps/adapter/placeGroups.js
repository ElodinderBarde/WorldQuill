// Places of the map selection, grouped for an overview: by world (only when places of several worlds are listed),
// then by faction, then by kind (cities, villages, other places). Pure functions.

const KIND_ORDER = ['CITY', 'VILLAGE', 'SITE'];
const KIND_LABELS = { CITY: 'Städte', VILLAGE: 'Dörfer', SITE: 'Orte' };
export const NO_FACTION = 'Ohne Fraktion';
const byName = (a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' });

/**
 * @param places [{ id, name, worldId, kind, factionName }]
 * @param worldNames Map worldId -> name
 * @returns [{ label, places }] in display order; places sorted by name inside a group
 */
export function groupPlaces(places, worldNames = new Map()) {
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
    return [...groups.values()]
        .sort((a, b) => byName(a.world ?? '', b.world ?? '')
            || factionOrder(a.faction) - factionOrder(b.faction) || byName(a.faction, b.faction)
            || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
        .map((group) => ({
            label: [group.world, group.faction, KIND_LABELS[group.kind]].filter(Boolean).join(' · '),
            places: [...group.places].sort((a, b) => byName(a.name, b.name)),
        }));
}
