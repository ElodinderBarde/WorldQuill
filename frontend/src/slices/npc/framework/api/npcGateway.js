import { apiClient } from '@/core/framework/http/apiClient.js';

const NPCS_PATH = '/api/npcs';

// The filter values are query parameters. The backend answers with one page: { items, page, size, totalItems }.
export const NPC_PAGE_SIZE = 50;

export const getNpcPage = (filters, page, size = NPC_PAGE_SIZE) =>
    apiClient.get(NPCS_PATH, { query: { ...filters, page, size } });

export const getNpcById = (npcId) => apiClient.get(`${NPCS_PATH}/${npcId}`);

export const getNpcsByClan = (clanId) => apiClient.get(`${NPCS_PATH}/by-clan/${clanId}`);

export const updateNpcNotes = (npcId, notes) => apiClient.put(`${NPCS_PATH}/${npcId}/notes`, { notes });

export const createNpc = (payload) => apiClient.post(NPCS_PATH, payload);

export const getRaceNames = () => apiClient.get(`${NPCS_PATH}/races/names`);

export const getClassNames = () => apiClient.get(`${NPCS_PATH}/classes/names`);

export const getClanPositionNames = () => apiClient.get(`${NPCS_PATH}/clan-positions/names`);

export const getSubclassNamesByClass = (npcClass) =>
    apiClient.get(`${NPCS_PATH}/subclasses/names`, { query: { npcClass } });

export const getSubclassesByClassId = (classId) => apiClient.get(`/api/subclasses/by-class/${classId}`);
