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
