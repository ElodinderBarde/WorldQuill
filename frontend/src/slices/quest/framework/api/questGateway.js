import { apiClient } from '@/core/framework/http/apiClient.js';

const QUEST_PATH = '/api/quest';

export const getQuests = () => apiClient.get(QUEST_PATH);

export const getActiveQuests = () => apiClient.get(`${QUEST_PATH}/active`);

export const createQuest = (quest) => apiClient.post(`${QUEST_PATH}/create`, quest);

export const updateQuestNotes = (questId, notes) => apiClient.put(`${QUEST_PATH}/${questId}/notes`, { notes });

// The quest board writes notes with an upper-case path. Kept as before; see the refactoring report.
export const updateQuestNotesUpperCasePath = (questId, notes) => apiClient.put(`/api/Quest/${questId}/notes`, { notes });

export const setQuestActive = (questId, active) => apiClient.put(`${QUEST_PATH}/${questId}/active`, { active });

export const completeQuest = (questId) => apiClient.put(`${QUEST_PATH}/${questId}/complete`);

export const reopenQuest = (questId) => apiClient.put(`${QUEST_PATH}/${questId}/incomplete`);
