// Maps location responses of /api/locations to view data.

import { groupPlaces, placeLabel } from '../../maps/adapter/placeGroups.js';

export function splitLocations(locations) {
    const safeLocations = Array.isArray(locations) ? locations : [];
    return {
        cities: safeLocations.filter((location) => location.cityName),
        villages: safeLocations.filter((location) => location.villageName),
    };
}

/** Prefix of a battlemap in place lists, so that it is not taken for a city or village. */
export const BATTLEMAP_PREFIX = 'Battlemap · ';

/** Name of the place; a battlemap carries the prefix and the place it belongs to. */
export function toLocationDisplayName(location) {
    if (location.battlemapName) {
        const parent = location.parentName ? ` (${location.parentName})` : '';
        return `${BATTLEMAP_PREFIX}${location.battlemapName}${parent}`;
    }
    return location.cityName ?? location.villageName ?? location.siteName;
}

/** Public image path of the location map; the backend stores Windows separators. */
export function toLocationMapPath(location) {
    if (!location?.locationMap) return null;
    return `/${location.locationMap.replaceAll('\\', '/')}`;
}

// Id field of /api/locations per settlement type of the World tree (CITY, VILLAGE, SITE, BATTLEMAP).
const ID_FIELD_BY_TYPE = { CITY: 'cityId', VILLAGE: 'villageId', SITE: 'siteId', BATTLEMAP: 'battlemapId' };

/** Location of a settlement node of the World tree ({ type, id }), else null. */
export function locationOfSettlement(locations, node) {
    const field = ID_FIELD_BY_TYPE[node?.type];
    if (!field || !Array.isArray(locations)) return null;
    return locations.find((location) => location[field] === node.id) ?? null;
}

/** Kind of the place for grouped lists (see maps/adapter/placeGroups.groupPlaces). */
function placeKindOf(location) {
    if (location.cityName) return 'CITY';
    if (location.villageName) return 'VILLAGE';
    if (location.battlemapName) return 'BATTLEMAP';
    return 'SITE';
}

/** A location as place of groupPlaces: grouped by faction and kind like the place list of "Shop erstellen". */
export const toGroupablePlace = (location) => ({
    id: location.locationId,
    name: location.cityName ?? location.villageName ?? location.siteName ?? location.battlemapName,
    kind: placeKindOf(location),
    factionName: location.factionName ?? null,
    parentName: location.battlemapName ? location.parentName ?? null : null,
});

const byId = (place) => place.id;

/**
 * Select options { value, label, group } of the locations, grouped by faction and kind like LocationOptions (for the
 * FilterPanel with keepOrder). valueOf: value of a place (default its location id).
 */
export function toGroupedLocationOptions(locations, valueOf = byId) {
    return groupPlaces((locations ?? []).map(toGroupablePlace)).flatMap((group) => group.places
        .map((place) => ({ value: valueOf(place), label: placeLabel(place), group: group.label })));
}
