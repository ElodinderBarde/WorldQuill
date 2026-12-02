import { apiClient } from '@/core/framework/http/apiClient.js';

const CLANS_PATH = '/api/clans';

export const getClans = () => apiClient.get(CLANS_PATH);

export const getClanById = (clanId) => apiClient.get(`${CLANS_PATH}/${clanId}`);

export const getClanNames = () => apiClient.get(`${CLANS_PATH}/names`);

// The backend returns the notes as plain text, not as JSON.
export const getClanNotes = (clanId) => apiClient.get(`${CLANS_PATH}/${clanId}/notes`, { responseType: 'text' });

export const saveClanNotes = (clanId, notes) => apiClient.put(`${CLANS_PATH}/${clanId}/notes`, { notes });

/** Body: { name, isFamilyClan, locationId }. Answer: the changed ClanDTO. */
export const updateClan = (clanId, clan) => apiClient.put(`${CLANS_PATH}/${clanId}`, clan);

/** The NPCs stay without clan; standings and relations with the clan are deleted. */
export const deleteClan = (clanId) => apiClient.delete(`${CLANS_PATH}/${clanId}`);
