// Options of the place dropdowns of the shop board (Welt, Fraktion, Art, Ortschaft). Pure functions.
// Relative imports: node --test does not know the Vite alias "@".
import { compareLabels } from '../../../core/usecase/sorting.js';
import {
    NO_FACTION, placeKindGroupLabel, placeKindName, placeKindRank, placeLabel,
} from '../../maps/adapter/placeGroups.js';
import { candidatePlaces, NO_VALUE, PLACE_FILTER_FIELDS, placeKey } from '../usecase/placeFilter.js';

const NO_WORLD = 'Ohne Welt';
const NO_KIND = 'Ohne Art';
const UNNAMED_PLACE = 'Ort ohne Namen';

/** Label of a place kind. An unknown kind shows its raw value, so a new kind of the backend works without change. */
export const placeKindLabel = (kind) => (kind == null ? NO_KIND : placeKindName(kind) ?? kind);

export const placeName = (place) => place.name ?? UNNAMED_PLACE;

/** Places with a name in every entry: the backend sends null for a location without city, village or site. */
export const withPlaceNames = (places) => (places ?? []).map((place) => ({ ...place, name: placeName(place) }));

const LABEL_OF = {
    worldId: (place, worldNames) => (place.worldId == null ? NO_WORLD : worldNames.get(place.worldId) ?? String(place.worldId)),
    factionName: (place) => place.factionName ?? NO_FACTION,
    kind: (place) => placeKindLabel(place.kind),
    // A sub-place shows its parent ("Hafenstadt › Mine"), a battlemap its place.
    placeId: (place) => placeLabel({ ...place, name: placeName(place) }),
};

// Known kinds keep their order (shared with every place list); unknown kinds follow alphabetically. Entries without
// value come last.
const RANK_OF = {
    worldId: () => 0,
    factionName: () => 0,
    kind: (place) => placeKindRank(place.kind),
    placeId: (place) => placeKindRank(place.kind),
};

// The place dropdown shows its places in groups by kind ("Städte", "Dörfer" ...), like every place list.
const GROUP_OF = {
    placeId: (place) => (place.kind == null ? NO_KIND : placeKindGroupLabel(place.kind)),
};

function fieldOptions(places, filters, field, worldNames) {
    const firstByKey = new Map();
    candidatePlaces(places, filters, field).forEach((place) => {
        const key = placeKey(place, field);
        if (!firstByKey.has(key)) firstByKey.set(key, place);
    });
    const noValueLast = (key) => (key === NO_VALUE ? 1 : 0);
    return [...firstByKey.entries()]
        .map(([key, place]) => ({
            value: key, label: LABEL_OF[field](place, worldNames), rank: RANK_OF[field](place), group: GROUP_OF[field]?.(place),
        }))
        .sort((left, right) => noValueLast(left.value) - noValueLast(right.value)
            || left.rank - right.rank || compareLabels(left.label, right.label))
        .map(({ value, label, group }) => (group === undefined ? { value, label } : { value, label, group }));
}

/**
 * Options of every place dropdown: each offers only what the choices before it leave.
 * @param places [{ id, name, worldId, kind, factionName }]
 * @param worldNames Map worldId -> name
 * @returns { worldId, factionName, kind, placeId }: [{ value, label }] in display order; the places carry their kind
 * group ({ value, label, group }) for the optgroups of the FilterPanel
 */
export function placeFilterOptions(places, filters, worldNames = new Map()) {
    return Object.fromEntries(PLACE_FILTER_FIELDS.map((field) => [field, fieldOptions(places, filters, field, worldNames)]));
}

/** Map worldId -> name of GET /api/maps/worlds. */
export const toWorldNames = (worlds) => new Map((worlds ?? []).map((world) => [world.id, world.name]));
