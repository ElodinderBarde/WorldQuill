import { apiClient } from '@/core/framework/http/apiClient.js';

const QUESTS_PATH = '/api/quests';

export const getQuests = () => apiClient.get(QUESTS_PATH);

export const getActiveQuests = () => apiClient.get(`${QUESTS_PATH}/active`);

export const createQuest = (quest) => apiClient.post(QUESTS_PATH, quest);

/** Changes name, description, group, reward, location, previous quest and conditions; status and note stay. */
export const updateQuest = (questId, quest) => apiClient.put(`${QUESTS_PATH}/${questId}`, quest);

export const updateQuestNotes = (questId, notes) => apiClient.put(`${QUESTS_PATH}/${questId}/notes`, { notes });

export const setQuestActive = (questId, active) => apiClient.put(`${QUESTS_PATH}/${questId}/active`, { active });

/** Posts the quest on the notice board of its place (posted true) or takes it down. */
export const setQuestPosted = (questId, posted) => apiClient.put(`${QUESTS_PATH}/${questId}/posted`, { posted });

/** NPCs of the quest: [{ questNpcId, npcId, npcName, function }]. */
export const getQuestNpcs = (questId) => apiClient.get(`/api/quest-npcs/by-quest/${questId}`);

export const completeQuest = (questId) => apiClient.put(`${QUESTS_PATH}/${questId}/complete`);

export const reopenQuest = (questId) => apiClient.put(`${QUESTS_PATH}/${questId}/reopen`);

/** Deletes the quest with its note; a following quest of a quest line keeps no link to it. */
export const deleteQuest = (questId) => apiClient.delete(`${QUESTS_PATH}/${questId}`);
