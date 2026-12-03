// Maps location responses of /api/locations to view data.

export function splitLocations(locations) {
    const safeLocations = Array.isArray(locations) ? locations : [];
    return {
        cities: safeLocations.filter((location) => location.cityName),
        villages: safeLocations.filter((location) => location.villageName),
    };
}

export function toLocationDisplayName(location) {
    return location.cityName ?? location.villageName ?? location.siteName;
}

/** Public image path of the location map; the backend stores Windows separators. */
export function toLocationMapPath(location) {
    if (!location?.locationMap) return null;
    return `/${location.locationMap.replaceAll('\\', '/')}`;
}

// Id field of /api/locations per settlement type of the World tree (CITY, VILLAGE, SITE).
const ID_FIELD_BY_TYPE = { CITY: 'cityId', VILLAGE: 'villageId', SITE: 'siteId' };

/** Location of a settlement node of the World tree ({ type, id }), else null. */
export function locationOfSettlement(locations, node) {
    const field = ID_FIELD_BY_TYPE[node?.type];
    if (!field || !Array.isArray(locations)) return null;
    return locations.find((location) => location[field] === node.id) ?? null;
}
