import { apiClient } from '@/core/framework/http/apiClient.js';

const PATH = '/api/map-layers';

/** [{ id, name }], sorted by name; per user, for every map. */
export const getMapLayers = () => apiClient.get(PATH);

/** layer: { name } */
export const createMapLayer = (layer) => apiClient.post(PATH, layer);

export const updateMapLayer = (layerId, layer) => apiClient.put(`${PATH}/${layerId}`, layer);

/** Markers and zones of the layer stay; they have no layer afterwards. */
export const deleteMapLayer = (layerId) => apiClient.delete(`${PATH}/${layerId}`);
