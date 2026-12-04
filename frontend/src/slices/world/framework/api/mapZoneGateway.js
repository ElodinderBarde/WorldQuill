import { apiClient } from '@/core/framework/http/apiClient.js';
import { mapScopeUrl } from './mapScopeUrl.js';

const ZONES = 'zones';

/** [{ id, name, color, opacity, points: [{ x, y }], layerId }], oldest first. */
export const getMapZones = (scope) => apiClient.get(mapScopeUrl(scope, ZONES));

/** zone: { name, color, opacity, points, layerId }; see toZoneRequest. */
export const createMapZone = (scope, zone) => apiClient.post(mapScopeUrl(scope, ZONES), zone);

export const updateMapZone = (zoneId, zone) => apiClient.put(`/api/zones/${zoneId}`, zone);

export const deleteMapZone = (zoneId) => apiClient.delete(`/api/zones/${zoneId}`);
