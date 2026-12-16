import { apiClient } from '@/core/framework/http/apiClient.js';

/** Inhabited dwellings with residents: [{ markerId, label, locationId, residents: [{ npcId, name }] }]. */
export const getHouseholds = () => apiClient.get('/api/npcs/households');
