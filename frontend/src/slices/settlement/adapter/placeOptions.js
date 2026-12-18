// Places of the test run of the settlement rules, grouped for the dropdown. Pure functions.
// Relative imports: node --test does not know the Vite alias "@".
import { groupPlaces } from '../../maps/adapter/placeGroups.js';

/**
 * Places of the test run grouped like every place list (world, faction, kind; battlemaps in their own group):
 * [{ label, places: [{ value, label }] }].
 */
export function toPlaceGroups(options) {
    const factionNames = new Map(options.factions.map((faction) => [Number(faction.value), faction.label]));
    const worldNames = new Map(options.worlds.map((world) => [world.id, world.label]));
    const places = options.places.map((place) => ({
        id: place.value,
        name: place.label,
        worldId: place.worldId,
        kind: place.kind,
        factionName: place.factionId == null ? null : factionNames.get(Number(place.factionId)) ?? null,
    }));
    return groupPlaces(places, worldNames)
        .map((group) => ({ label: group.label, places: group.places.map((place) => ({ value: place.id, label: place.name })) }));
}
