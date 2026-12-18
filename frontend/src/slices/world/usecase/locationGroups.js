// Location selection of the home page: locations grouped by faction, then by kind; all battlemaps in one group after
// the factions (they do not mix with the places without faction). A sub-place (site with parent) stands in the kind of
// its city or village, right after it, with its path ("Hafenstadt › Mine"). Pure functions; kinds and labels come from
// the shared place groups (maps/adapter/placeGroups.js).
import {
    PATH_SEPARATOR, PLACE_KIND, PLACE_KIND_ORDER, placeKindGroupLabel, placeKindOfLocation,
} from '../../maps/adapter/placeGroups.js';

export const WITHOUT_FACTION_LABEL = 'Ohne Fraktion';
const WITHOUT_FACTION_KEY = 'none';
const BATTLEMAPS_KEY = 'battlemaps';

export const locationNameOf = (location) => location.cityName ?? location.villageName ?? location.siteName
    ?? location.battlemapName ?? '';

/** Name in the selection: a sub-place shows its path (from toLocationGroups). */
export const locationLabelOf = (location) => location.pathLabel ?? locationNameOf(location);

const matches = (location, searchText) => locationNameOf(location).toLowerCase().includes(searchText.trim().toLowerCase());

const byLabel = (left, right) => locationLabelOf(left).localeCompare(locationLabelOf(right), 'de');

// Guard against a cycle in old data (the backend allows two levels of sub-places).
const MAX_CHAIN = 16;

const isSubPlace = (location, byId) => Boolean(location.siteName) && location.parentLocationId != null
    && byId.has(location.parentLocationId);

/** City or village at the top of a sub-place, and the sub-place as copy with its path; else the location itself. */
function withRoot(location, byId) {
    if (!isSubPlace(location, byId)) return { root: location, entry: location };
    const names = [locationNameOf(location)];
    let current = location;
    for (let step = 0; isSubPlace(current, byId) && step < MAX_CHAIN; step += 1) {
        current = byId.get(current.parentLocationId);
        names.unshift(locationNameOf(current));
    }
    return { root: current, entry: { ...location, pathLabel: names.join(PATH_SEPARATOR) } };
}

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
    const all = locations ?? [];
    const byId = new Map(all.map((location) => [location.locationId, location]));
    const visible = all.filter((location) => matches(location, searchText));
    const byGroup = new Map();
    visible.forEach((location) => {
        const { root, entry } = withRoot(location, byId);
        const { key, label } = groupKeyOf(root);
        if (!byGroup.has(key)) byGroup.set(key, { key, label, entries: [] });
        byGroup.get(key).entries.push({ kind: placeKindOfLocation(root), location: entry });
    });
    return [...byGroup.values()]
        .sort(compareGroups)
        .map((group) => ({
            key: group.key,
            label: group.label,
            count: group.entries.length,
            kinds: PLACE_KIND_ORDER
                .map((kind) => ({
                    kind,
                    label: placeKindGroupLabel(kind),
                    locations: group.entries.filter((entry) => entry.kind === kind).map((entry) => entry.location).sort(byLabel),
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
