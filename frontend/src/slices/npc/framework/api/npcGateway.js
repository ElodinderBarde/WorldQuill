import { apiClient } from '@/core/framework/http/apiClient.js';

const NPCS_PATH = '/api/npcs';
const FAMILY_TREES_PATH = '/api/family-trees';

// The filter values are query parameters. The backend answers with one page: { items, page, size, totalItems }.
export const NPC_PAGE_SIZE = 50;

export const getNpcPage = (filters, page, size = NPC_PAGE_SIZE) =>
    apiClient.get(NPCS_PATH, { query: { ...filters, page, size } });

export const getNpcById = (npcId) => apiClient.get(`${NPCS_PATH}/${npcId}`);

/** Deletes the chosen NPCs with quest links, family, stats and note. Answer: { count }. */
export const deleteNpcs = (npcIds) => apiClient.post(`${NPCS_PATH}/bulk-delete`, { npcIds });

/** Deletes every NPC that matches the filters of the list. Answer: { count }. */
export const deleteMatchingNpcs = (filters) => apiClient.post(`${NPCS_PATH}/bulk-delete-matching`, null, { query: filters });

/** NPCs without place among the filtered ones get a random place of their world. Answer: { count }. */
export const placeUnplacedNpcs = (filters) => apiClient.post(`${NPCS_PATH}/place-unplaced`, null, { query: filters });

export const getNpcsByClan = (clanId) => apiClient.get(`${NPCS_PATH}/by-clan/${clanId}`);

export const updateNpcNotes = (npcId, notes) => apiClient.put(`${NPCS_PATH}/${npcId}/notes`, { notes });

/** Answer: the created NPC (NpcReadDTO with npcId). */
export const createNpc = (payload) => apiClient.post(NPCS_PATH, payload);

// NPC page: single values. Each call answers with the changed NPC.
export const updateNpcAttribute = (npcId, attribute, valueId) =>
    apiClient.put(`${NPCS_PATH}/${npcId}/attributes/${attribute}`, { valueId });

export const updateNpcBasics = (npcId, basics) => apiClient.put(`${NPCS_PATH}/${npcId}/basics`, basics);

export const updateNpcStats = (npcId, stats) => apiClient.put(`${NPCS_PATH}/${npcId}/stats`, stats);

/** The party has met the NPC (dashboard figure "NPCs getroffen"). Answer: the NPC. */
export const updateNpcMet = (npcId, met) => apiClient.put(`${NPCS_PATH}/${npcId}/met`, { met });

export const updateNpcPlace = (npcId, place) => apiClient.put(`${NPCS_PATH}/${npcId}/place`, place);

/** Home: { locationId, markerId }; the marker must be on the map of the home. */
export const updateNpcHome = (npcId, home) => apiClient.put(`${NPCS_PATH}/${npcId}/home`, home);

/** Workplace only: { shopId, employeeRoleId | customerRoleId }; all null removes the NPC from its shop. */
export const updateNpcWorkplace = (npcId, workplace) => apiClient.put(`${NPCS_PATH}/${npcId}/workplace`, workplace);

/** Daily routine: [{ timeOfDay, locationId, locationName, shopId, shopName, markerId, markerLabel, position }] for MORNING, NOON, EVENING, NIGHT. */
export const getNpcDayRoutine = (npcId) => apiClient.get(`${NPCS_PATH}/${npcId}/day-routine`);

/** Place at one time of day: { locationId, shopId, markerId, position, activity }; all empty removes the entry. */
export const setNpcDayLocation = (npcId, timeOfDay, place) => apiClient.put(`${NPCS_PATH}/${npcId}/day-routine/${timeOfDay}`, place);

export const getRaceNames = () => apiClient.get(`${NPCS_PATH}/races/names`);

export const getClassNames = () => apiClient.get(`${NPCS_PATH}/classes/names`);

export const getClanPositionNames = () => apiClient.get(`${NPCS_PATH}/clan-positions/names`);

export const getSubclassNamesByClass = (npcClass) =>
    apiClient.get(`${NPCS_PATH}/subclasses/names`, { query: { npcClass } });

export const getSubclassesByClassId = (classId) => apiClient.get(`/api/subclasses/by-class/${classId}`);

/** Relatives of an NPC: [{ relatedNpcId, relatedNpcName, relationType, pictureUrl, age }]. */
export const getNpcFamilyTree = (npcId) => apiClient.get(`${FAMILY_TREES_PATH}/${npcId}`);

/** The NPC relativeId has the role relationType for npcId. The backend saves both directions and replaces an older role. */
export const addNpcRelative = (npcId, relativeId, relationType) =>
    apiClient.post(`${FAMILY_TREES_PATH}/${npcId}/relatives`, { relativeId, relationType });

export const removeNpcRelative = (npcId, relativeId) =>
    apiClient.delete(`${FAMILY_TREES_PATH}/${npcId}/relatives/${relativeId}`);

// Quests of an NPC (NPC page). Links: [{ questNpcId, npcId, npcName, questId, questName, function }].
export const getQuestLinksOfNpc = (npcId) => apiClient.get(`/api/quest-npcs/by-npc/${npcId}`);

/** Quests of the user to choose from: [{ questID, questName, ... }]. */
export const getQuestChoices = () => apiClient.get('/api/quests');

/** 409: the NPC is in the quest already. */
export const addNpcToQuest = (questId, npcId, questFunction) =>
    apiClient.post('/api/quest-npcs', { questId, npcId, function: questFunction });

export const removeQuestLink = (questNpcId) => apiClient.delete(`/api/quest-npcs/${questNpcId}`);

/** Generates count new relatives (1 to 20) in the world and place of the NPC. Answer: the new relations. */
export const generateNpcFamily = (npcId, count) => apiClient.post(`${FAMILY_TREES_PATH}/${npcId}`, { count });
