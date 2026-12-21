import { MAP_TYPE } from './mapDocument.js';

/**
 * A live map needs layer pictures when a viewer shows it: the map of a place, a generated interior (shop, source map)
 * or the world map of a world. Other maps (sketches without binding) need none.
 * @param {{ type?: string, placeId?: number|null, worldId?: number|null, sourceMapId?: number|null }|null} map
 */
export const needsPictures = (map) => Boolean(map) && (map.placeId != null || map.sourceMapId != null
    || (map.type === MAP_TYPE.WORLD && map.worldId != null));
