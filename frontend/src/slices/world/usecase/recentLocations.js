// Quick choice of the home page: the last chosen locations. Pure functions.

export const MAX_RECENT_LOCATIONS = 4;

/** The chosen location moves to the front; the list keeps at most MAX_RECENT_LOCATIONS ids. */
export function rememberLocationId(recentIds, locationId) {
    const others = (recentIds ?? []).filter((id) => id !== locationId);
    return [locationId, ...others].slice(0, MAX_RECENT_LOCATIONS);
}

/** Locations of the stored ids, in this order. A deleted location drops out. */
export function toRecentLocations(recentIds, locations) {
    const byId = new Map(locations.map((location) => [location.locationId, location]));
    return (recentIds ?? []).map((id) => byId.get(id)).filter(Boolean);
}
