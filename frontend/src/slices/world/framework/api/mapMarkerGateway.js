import { apiClient } from '@/core/framework/http/apiClient.js';
import { mapScopeUrl } from './mapScopeUrl.js';

const MARKERS = 'markers';

/**
 * [{ id, x, y, label, flag, color, shopId, shopName, npcId, npcName, clanId, clanName, linkedLocationId,
 * linkedLocationName, noteId, notes, noteSource, layerId }]
 */
export const getMapMarkers = (scope) => apiClient.get(mapScopeUrl(scope, MARKERS));

/** marker: see toMarkerRequest; x and y as share of the image (0 ... 1). */
export const createMapMarker = (scope, marker) => apiClient.post(mapScopeUrl(scope, MARKERS), marker);

export const updateMapMarker = (markerId, marker) => apiClient.put(`/api/markers/${markerId}`, marker);

export const saveMapMarkerNote = (markerId, notes) => apiClient.put(`/api/markers/${markerId}/note`, { notes });

export const deleteMapMarker = (markerId) => apiClient.delete(`/api/markers/${markerId}`);
