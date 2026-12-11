// Narrowing place filter of the shop board: world, then faction, then kind, then place.
// Each choice narrows the choices after it. Pure functions on the places of GET /api/maps/places (MapPlaceDTO).

/**
 * Filter key of a place without world or faction. Faction names are free text: a faction with exactly this name
 * would share the key, which is accepted because the name is not a sensible faction name.
 */
export const NO_VALUE = '__none__';

/** Filter fields in narrowing order. An empty value means "all". */
export const PLACE_FILTER_FIELDS = ['worldId', 'factionName', 'kind', 'placeId'];

const keyOrNone = (value) => (value == null ? NO_VALUE : String(value));

// Select values are strings; the keys compare as strings so that ids from the DTO and from the dropdown match.
const KEY_OF = {
    worldId: (place) => keyOrNone(place.worldId),
    factionName: (place) => keyOrNone(place.factionName),
    kind: (place) => keyOrNone(place.kind),
    placeId: (place) => String(place.id),
};

/** Filter key of a place for one filter field. */
export const placeKey = (place, field) => KEY_OF[field](place);

/** Places that match the chosen values of the given fields. */
export function placesMatching(places, filters, fields = PLACE_FILTER_FIELDS) {
    return (places ?? []).filter((place) => fields.every((field) => !filters[field] || placeKey(place, field) === filters[field]));
}

/** Places that the dropdown of a field offers: they match the choices of all fields before it. */
export function candidatePlaces(places, filters, field) {
    return placesMatching(places, filters, PLACE_FILTER_FIELDS.slice(0, PLACE_FILTER_FIELDS.indexOf(field)));
}

export const hasPlaceFilter = (filters) => PLACE_FILTER_FIELDS.some((field) => Boolean(filters[field]));

/** Location ids (as text) that the place filter allows, or null when no place filter is set. */
export function allowedLocationIds(places, filters) {
    return hasPlaceFilter(filters) ? new Set(placesMatching(places, filters).map((place) => String(place.id))) : null;
}

/**
 * Sets one filter value. When a place field changes, every later place field whose value no longer fits is reset,
 * so that the dropdowns never show a choice that hides all places.
 */
export function withFilterChoice(filters, field, value, places) {
    const chosen = { ...filters, [field]: value };
    const index = PLACE_FILTER_FIELDS.indexOf(field);
    if (index < 0) return chosen;
    return PLACE_FILTER_FIELDS.slice(index + 1).reduce((current, child) => {
        const fits = !current[child] || candidatePlaces(places, current, child).some((place) => placeKey(place, child) === current[child]);
        return fits ? current : { ...current, [child]: '' };
    }, chosen);
}
