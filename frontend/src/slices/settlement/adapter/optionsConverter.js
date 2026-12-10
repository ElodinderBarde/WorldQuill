import { MAP_TYPES } from '@/slices/maps/usecase/mapWizard.js';

export const EMPTY_OPTIONS = Object.freeze({ worlds: [], factions: [], placeKinds: [], mapTypes: [], shopTypes: [], places: [] });

/** Options of the backend for the UI: map types get the German labels of the Map Maker, world ids become numbers. */
export function toRuleOptions(dto) {
    const mapTypeLabel = (value) => MAP_TYPES.find((type) => type.id === value)?.label ?? value;
    const withWorld = (entry) => ({ ...entry, worldId: entry.worldId == null ? null : Number(entry.worldId) });
    return {
        worlds: dto.worlds.map((world) => ({ ...world, id: Number(world.value) })),
        factions: dto.factions.map(withWorld),
        placeKinds: dto.placeKinds,
        mapTypes: dto.mapTypes.map((type) => ({ ...type, label: mapTypeLabel(type.value) })),
        shopTypes: dto.shopTypes,
        places: dto.places.map(withWorld).map((place) => ({ ...place, id: Number(place.value) })),
    };
}

export const worldLabel = (options, worldId) =>
    (worldId == null ? 'Alle Welten' : options.worlds.find((world) => world.id === worldId)?.label ?? `Welt ${worldId}`);
