import { apiClient } from '@/core/framework/http/apiClient.js';

const MAPS_PATH = '/api/maps';

export const getMaps = () => apiClient.get(MAPS_PATH);

export const getMap = (mapId) => apiClient.get(`${MAPS_PATH}/${mapId}`);

/** Body: { name, type, placeId, worldId, document }. Returns the new draft (DrawnMapDTO). */
export const createMap = (request) => apiClient.post(MAPS_PATH, request);

/** Autosave. Returns { version, updatedAt }; 409 when another tab saved in between. */
export const saveMapDocument = (mapId, version, document) =>
    apiClient.put(`${MAPS_PATH}/${mapId}/document`, { version, document });

/** Body: { name, type, placeId, worldId }. */
export const updateMap = (mapId, basicData) => apiClient.put(`${MAPS_PATH}/${mapId}`, basicData);

/** Open draft of a live map (created when missing). */
export const startEditingMap = (mapId) => apiClient.post(`${MAPS_PATH}/${mapId}/draft`);

export const copyMap = (mapId) => apiClient.post(`${MAPS_PATH}/${mapId}/copy`);

/**
 * Publishes a draft. publication { markers, shops, npcs }: what the building stamps create on the place map.
 * Answer: { map, publication: { markersCreated, markersUpdated, markersRemoved, shopsCreated, npcsCreated, notes } }.
 */
export const publishMap = (mapId, version, publication) =>
    apiClient.post(`${MAPS_PATH}/${mapId}/publish`, { version, ...publication });

export const deleteMap = (mapId) => apiClient.delete(`${MAPS_PATH}/${mapId}`);

export function saveMapPreview(mapId, pngBlob) {
    const form = new FormData();
    form.append('file', pngBlob, 'preview.png');
    return apiClient.put(`${MAPS_PATH}/${mapId}/preview`, form);
}

/** Blob of the preview picture; the caller makes an object URL (a bearer token cannot go into <img src>). */
export const getMapPreview = (mapId) => apiClient.get(`${MAPS_PATH}/${mapId}/preview`, { responseType: 'blob' });

/**
 * Layer pictures of a map for the place map of the world slice; replaces the old ones.
 * pictures: [{ key, name, kind, level, hiddenByDefault, blob }], bottom first. version: version of the draft document
 * (pictures rendered before publishing; publishing moves them to the live map); leave it out for a live map.
 */
export function saveMapRender(mapId, pictures, version = undefined) {
    const form = new FormData();
    const layers = pictures.map(({ key, name, kind, level, hiddenByDefault }) => ({ key, name, kind, level, hiddenByDefault }));
    form.append('layers', new Blob([JSON.stringify(layers)], { type: 'application/json' }));
    pictures.forEach((picture) => form.append('files', picture.blob, `${picture.key}.${picture.blob.type.split('/')[1] ?? 'png'}`));
    return apiClient.put(`${MAPS_PATH}/${mapId}/render`, form, { query: { version } });
}

/** Layer pictures of a map, bottom first: [{ key, name, kind, level, hiddenByDefault }]. */
export const getRenderedLayers = (mapId) => apiClient.get(`${MAPS_PATH}/${mapId}/render`);

export const getRenderedLayer = (mapId, layerKey) =>
    apiClient.get(`${MAPS_PATH}/${mapId}/render/${encodeURIComponent(layerKey)}`, { responseType: 'blob' });

/**
 * Live map of a place, or null when the place has none:
 * { id, name, publishedAt, widthM, heightM, layers: [{ key, name, kind, level, hiddenByDefault }], grid }.
 */
export const getLiveMapOfPlace = (placeId) => apiClient.get(`${MAPS_PATH}/places/${placeId}/live`);

/** Live world map (type WORLD) of a world; empty answer (204) when the world has none. */
export const getLiveMapOfWorld = (worldId) => apiClient.get(`${MAPS_PATH}/worlds/${worldId}/live`);

/** Live interior map of a shop (generated from its building stamp); null when the shop has none. */
export const getShopInterior = (shopId) => apiClient.get(`${MAPS_PATH}/shops/${shopId}/interior`);

export const getMapWorlds = () => apiClient.get(`${MAPS_PATH}/worlds`);

export const getMapPlaces = (worldId) => apiClient.get(`${MAPS_PATH}/places`, { query: { worldId: worldId ?? undefined } });
