import { apiClient } from '@/core/framework/http/apiClient.js';

const PATH = '/api/map-marker-items';

/** Items at a marker: [{ id, markerId, markerLabel, mapName, locationId, itemId, itemName, rarity, quantity, note }]. */
export const getItemsOfMarker = (markerId) => apiClient.get(PATH, { query: { markerId } });

/** Markers that hold the item (same entries). */
export const getPlacementsOfItem = (itemId) => apiClient.get(PATH, { query: { itemId } });

export const addItemToMarker = ({ markerId, itemId, quantity, note }) => apiClient.post(PATH, { markerId, itemId, quantity, note });

export const removeMarkerItem = (id) => apiClient.delete(`${PATH}/${id}`);
