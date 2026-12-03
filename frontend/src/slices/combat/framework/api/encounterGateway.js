import { apiClient } from '@/core/framework/http/apiClient.js';

/**
 * [{ id, name, categoryId, categoryName, questId, questName,
 *    waves: [{ name, groups: [{ name, monsterId, count, hitPoints, armorClass, initiativeBonus }] }] }]
 */
export const getEncounters = () => apiClient.get('/api/encounters');

export const createEncounter = (encounter) => apiClient.post('/api/encounters', encounter);

export const updateEncounter = (encounterId, encounter) => apiClient.put(`/api/encounters/${encounterId}`, encounter);

export const deleteEncounter = (encounterId) => apiClient.delete(`/api/encounters/${encounterId}`);

/** [{ id, name }], sorted by name. */
export const getEncounterCategories = () => apiClient.get('/api/encounter-categories');

export const createEncounterCategory = (name) => apiClient.post('/api/encounter-categories', { name });

/** The encounters of the category stay, without category. */
export const deleteEncounterCategory = (categoryId) => apiClient.delete(`/api/encounter-categories/${categoryId}`);
