// Location selection of the home page: locations grouped by faction, then by kind. Pure functions.

export const LOCATION_KIND = {
    CITY: 'city',
    VILLAGE: 'village',
    SITE: 'site',
    BATTLEMAP: 'battlemap',
};

const KIND_ORDER = [
    { kind: LOCATION_KIND.CITY, label: 'Städte' },
    { kind: LOCATION_KIND.VILLAGE, label: 'Dörfer' },
    { kind: LOCATION_KIND.SITE, label: 'Andere Orte' },
    { kind: LOCATION_KIND.BATTLEMAP, label: 'Battlemaps' },
];

export const WITHOUT_FACTION_LABEL = 'Ohne Fraktion';
const WITHOUT_FACTION_KEY = 'none';

export function locationKindOf(location) {
    if (location.cityName) return LOCATION_KIND.CITY;
    if (location.villageName) return LOCATION_KIND.VILLAGE;
    if (location.battlemapName) return LOCATION_KIND.BATTLEMAP;
    return LOCATION_KIND.SITE;
}

export const locationNameOf = (location) => location.cityName ?? location.villageName ?? location.siteName
    ?? location.battlemapName ?? '';

const matches = (location, searchText) => locationNameOf(location).toLowerCase().includes(searchText.trim().toLowerCase());

const byName = (left, right) => locationNameOf(left).localeCompare(locationNameOf(right), 'de');

/**
 * [{ key, label, count, kinds: [{ kind, label, locations }] }]
 * Factions by name, "Ohne Fraktion" last; empty kinds and factions drop out. searchText filters by name.
 */
export function toLocationGroups(locations, searchText = '') {
    const visible = (locations ?? []).filter((location) => matches(location, searchText));
    const byFaction = new Map();
    visible.forEach((location) => {
        const key = location.factionId == null ? WITHOUT_FACTION_KEY : String(location.factionId);
        if (!byFaction.has(key)) byFaction.set(key, { key, label: location.factionName ?? WITHOUT_FACTION_LABEL, locations: [] });
        byFaction.get(key).locations.push(location);
    });
    return [...byFaction.values()]
        .sort((left, right) => compareFactions(left, right))
        .map((faction) => ({
            key: faction.key,
            label: faction.label,
            count: faction.locations.length,
            kinds: KIND_ORDER
                .map(({ kind, label }) => ({ kind, label, locations: faction.locations.filter((location) => locationKindOf(location) === kind).sort(byName) }))
                .filter((group) => group.locations.length > 0),
        }));
}

function compareFactions(left, right) {
    if (left.key === WITHOUT_FACTION_KEY) return 1;
    if (right.key === WITHOUT_FACTION_KEY) return -1;
    return left.label.localeCompare(right.label, 'de');
}

/**
 * A faction is open while the user searches, when it holds the chosen location, or when it is the only one.
 * Otherwise the list starts short: only the faction names.
 */
export function isFactionOpenByDefault(group, { searching, selectedId, groupCount }) {
    if (searching || groupCount === 1) return true;
    return group.kinds.some((kind) => kind.locations.some((location) => location.locationId === selectedId));
}
