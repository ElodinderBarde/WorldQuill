// Options of the place dropdowns of the shop board (Welt, Fraktion, Art, Ortschaft). Pure functions.
// Relative imports: node --test does not know the Vite alias "@".
import { compareLabels } from '../../../core/usecase/sorting.js';
import { NO_FACTION } from '../../maps/adapter/placeGroups.js';
import { candidatePlaces, NO_VALUE, PLACE_FILTER_FIELDS, placeKey } from '../usecase/placeFilter.js';

const KIND_ORDER = ['CITY', 'VILLAGE', 'SITE', 'BATTLEMAP'];
const KIND_LABELS = { CITY: 'Stadt', VILLAGE: 'Dorf', SITE: 'Anderer Ort', BATTLEMAP: 'Battlemap' };
const NO_WORLD = 'Ohne Welt';
const NO_KIND = 'Ohne Art';
const UNNAMED_PLACE = 'Ort ohne Namen';

/** Label of a place kind. An unknown kind shows its raw value, so a new kind of the backend works without change. */
export const placeKindLabel = (kind) => (kind == null ? NO_KIND : KIND_LABELS[kind] ?? kind);

export const placeName = (place) => place.name ?? UNNAMED_PLACE;

/** Places with a name in every entry: the backend sends null for a location without city, village or site. */
export const withPlaceNames = (places) => (places ?? []).map((place) => ({ ...place, name: placeName(place) }));

const LABEL_OF = {
    worldId: (place, worldNames) => (place.worldId == null ? NO_WORLD : worldNames.get(place.worldId) ?? String(place.worldId)),
    factionName: (place) => place.factionName ?? NO_FACTION,
    kind: (place) => placeKindLabel(place.kind),
    placeId: (place) => placeName(place),
};

// Known kinds keep their order; unknown kinds follow alphabetically. Entries without value come last.
const kindRank = (kind) => (KIND_ORDER.includes(kind) ? KIND_ORDER.indexOf(kind) : KIND_ORDER.length);
const RANK_OF = {
    worldId: () => 0,
    factionName: () => 0,
    kind: (place) => kindRank(place.kind),
    placeId: () => 0,
};

function fieldOptions(places, filters, field, worldNames) {
    const firstByKey = new Map();
    candidatePlaces(places, filters, field).forEach((place) => {
        const key = placeKey(place, field);
        if (!firstByKey.has(key)) firstByKey.set(key, place);
    });
    const noValueLast = (key) => (key === NO_VALUE ? 1 : 0);
    return [...firstByKey.entries()]
        .map(([key, place]) => ({ value: key, label: LABEL_OF[field](place, worldNames), rank: RANK_OF[field](place) }))
        .sort((left, right) => noValueLast(left.value) - noValueLast(right.value)
            || left.rank - right.rank || compareLabels(left.label, right.label))
        .map(({ value, label }) => ({ value, label }));
}

/**
 * Options of every place dropdown: each offers only what the choices before it leave.
 * @param places [{ id, name, worldId, kind, factionName }]
 * @param worldNames Map worldId -> name
 * @returns { worldId, factionName, kind, placeId }: [{ value, label }] in display order
 */
export function placeFilterOptions(places, filters, worldNames = new Map()) {
    return Object.fromEntries(PLACE_FILTER_FIELDS.map((field) => [field, fieldOptions(places, filters, field, worldNames)]));
}

/** Map worldId -> name of GET /api/maps/worlds. */
export const toWorldNames = (worlds) => new Map((worlds ?? []).map((world) => [world.id, world.name]));
