import { apiClient } from '@/core/framework/http/apiClient.js';

/** [{ id, x, y, label, flag, shopId, shopName, npcId, npcName, noteId, notes }] */
export const getMapMarkers = (locationId) => apiClient.get(`/api/locations/${locationId}/markers`);

/** marker: { x, y, label, flag, shopId, npcId }; x and y as share of the image (0 ... 1). */
export const createMapMarker = (locationId, marker) => apiClient.post(`/api/locations/${locationId}/markers`, marker);

export const updateMapMarker = (markerId, marker) => apiClient.put(`/api/markers/${markerId}`, marker);

export const saveMapMarkerNote = (markerId, notes) => apiClient.put(`/api/markers/${markerId}/note`, { notes });

export const deleteMapMarker = (markerId) => apiClient.delete(`/api/markers/${markerId}`);
