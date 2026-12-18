// Location selection of the home page: locations grouped by faction, then by kind; all battlemaps in one group after
// the factions (they do not mix with the places without faction). Pure functions; kinds and labels come from the
// shared place groups (maps/adapter/placeGroups.js).
import {
    PLACE_KIND, PLACE_KIND_ORDER, placeKindGroupLabel, placeKindOfLocation,
} from '../../maps/adapter/placeGroups.js';

export const WITHOUT_FACTION_LABEL = 'Ohne Fraktion';
const WITHOUT_FACTION_KEY = 'none';
const BATTLEMAPS_KEY = 'battlemaps';

export const locationNameOf = (location) => location.cityName ?? location.villageName ?? location.siteName
    ?? location.battlemapName ?? '';

const matches = (location, searchText) => locationNameOf(location).toLowerCase().includes(searchText.trim().toLowerCase());

const byName = (left, right) => locationNameOf(left).localeCompare(locationNameOf(right), 'de');

function groupKeyOf(location) {
    if (placeKindOfLocation(location) === PLACE_KIND.BATTLEMAP) {
        return { key: BATTLEMAPS_KEY, label: placeKindGroupLabel(PLACE_KIND.BATTLEMAP) };
    }
    if (location.factionId == null) return { key: WITHOUT_FACTION_KEY, label: WITHOUT_FACTION_LABEL };
    return { key: String(location.factionId), label: location.factionName ?? WITHOUT_FACTION_LABEL };
}

/**
 * [{ key, label, count, kinds: [{ kind, label, locations }] }]
 * Factions by name, then "Ohne Fraktion", then "Battlemaps"; empty kinds and groups drop out. searchText filters by name.
 */
export function toLocationGroups(locations, searchText = '') {
    const visible = (locations ?? []).filter((location) => matches(location, searchText));
    const byGroup = new Map();
    visible.forEach((location) => {
        const { key, label } = groupKeyOf(location);
        if (!byGroup.has(key)) byGroup.set(key, { key, label, locations: [] });
        byGroup.get(key).locations.push(location);
    });
    return [...byGroup.values()]
        .sort(compareGroups)
        .map((group) => ({
            key: group.key,
            label: group.label,
            count: group.locations.length,
            kinds: PLACE_KIND_ORDER
                .map((kind) => ({
                    kind,
                    label: placeKindGroupLabel(kind),
                    locations: group.locations.filter((location) => placeKindOfLocation(location) === kind).sort(byName),
                }))
                .filter((kind) => kind.locations.length > 0),
        }));
}

const groupRank = (group) => {
    if (group.key === BATTLEMAPS_KEY) return 2;
    return group.key === WITHOUT_FACTION_KEY ? 1 : 0;
};

function compareGroups(left, right) {
    return groupRank(left) - groupRank(right) || left.label.localeCompare(right.label, 'de');
}

/**
 * A faction is open while the user searches, when it holds the chosen location, or when it is the only one.
 * Otherwise the list starts short: only the faction names.
 */
export function isFactionOpenByDefault(group, { searching, selectedId, groupCount }) {
    if (searching || groupCount === 1) return true;
    return group.kinds.some((kind) => kind.locations.some((location) => location.locationId === selectedId));
}
