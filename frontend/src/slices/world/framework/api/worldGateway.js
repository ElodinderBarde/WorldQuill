import { apiClient } from '@/core/framework/http/apiClient.js';

export const getCampaigns = () => apiClient.get('/api/campaigns');

/** Tree of one campaign: nodes { type, id, name, noteId, children }. */
export const getWorldTree = (campaignId) => apiClient.get(`/api/world/campaigns/${campaignId}/tree`);

/** Creates or updates the note of an entity (type: city, village, shop, clan, quest, npc). Answer { noteId }. */
export const saveEntityNote = (type, id, notes) =>
    apiClient.put(`/api/world/${type.toLowerCase()}/${id}/note`, { notes });

/** Notes that link to the note with [[title]]: [{ id, title, kind, snippet }]. */
export const getBacklinks = (noteId) => apiClient.get(`/api/notes/${noteId}/backlinks`);

/** All notes of the user (free and of entities) whose title or text contains the text. */
export const searchNotes = (text) => apiClient.get('/api/notes/search', { query: { q: text } });
