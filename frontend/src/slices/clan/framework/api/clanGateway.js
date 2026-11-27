import { apiClient } from '@/core/framework/http/apiClient.js';

const CLAN_PATH = '/api/clan';

export const getClans = () => apiClient.get(CLAN_PATH);

export const getClanById = (clanId) => apiClient.get(`${CLAN_PATH}/${clanId}`);

// The backend returns the notes as plain text, not as JSON.
export const getClanNotes = (clanId) => apiClient.get(`${CLAN_PATH}/GetClanNotes/${clanId}`, { responseType: 'text' });

export const saveClanNotes = (clanId, notes) => apiClient.put(`${CLAN_PATH}/updateNotes/${clanId}`, { clanNotes: notes });
