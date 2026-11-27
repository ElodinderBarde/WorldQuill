import { apiClient } from '@/core/framework/http/apiClient.js';

const NPCS_PATH = '/api/npcs';

export const filterNpcs = (filters) => apiClient.get(`${NPCS_PATH}/dto/filter`, { query: filters });

export const getNpcById = (npcId) => apiClient.get(`${NPCS_PATH}/${npcId}`);

export const getNpcsByClan = (clanId) => apiClient.get(`${NPCS_PATH}/byClan/${clanId}`);

export const updateNpcNotes = (npcId, notes) => apiClient.put(`${NPCS_PATH}/${npcId}`, { notes });

export const createNpc = (payload) => apiClient.post(NPCS_PATH, payload);

export const getRaceNames = () => apiClient.get(`${NPCS_PATH}/races/names`);

export const getClassNames = () => apiClient.get(`${NPCS_PATH}/classes/names`);

export const getClanNames = () => apiClient.get(`${NPCS_PATH}/clans/names`);

export const getClanPositionNames = () => apiClient.get(`${NPCS_PATH}/clanpositions/names`);

export const getSubclassNamesByClass = (npcClass) =>
    apiClient.get(`${NPCS_PATH}/subclasses/names/byClass`, { query: { npcClass } });

export const getSubclassesByClassId = (classId) => apiClient.get(`${NPCS_PATH}/subclasses/byClass/${classId}`);
