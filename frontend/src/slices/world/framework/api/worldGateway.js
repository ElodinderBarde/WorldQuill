import { apiClient } from '@/core/framework/http/apiClient.js';

export const getCampaigns = () => apiClient.get('/api/campaigns');

/**
 * New world from the intro (WorldSetupRequest): { worldName, description, settlement: { type, name,
 * factionName }, partyName }. Only worldName is required. Answer: the new campaign { id, campaignName }.
 */
export const createWorld = (setup) => apiClient.post('/api/campaigns', setup);

/** Numbers of what the delete of a world takes along: { worldName, places, factions, clans, npcs, shops, quests, markers }. */
export const getWorldRemovalPreview = (campaignId) => apiClient.get(`/api/campaigns/${campaignId}/removal-preview`);

/** Deletes the world with everything in it (places, NPCs, shops, quests, maps, notes of the entries). */
export const deleteWorld = (campaignId) => apiClient.delete(`/api/campaigns/${campaignId}`);

/** timeOfDay: MORNING, NOON, EVENING or NIGHT. */
export const changeTimeOfDay = (campaignId, timeOfDay) => apiClient.put(`/api/campaigns/${campaignId}/time-of-day`, { timeOfDay });

/**
 * currencyMode: COINS, GOLD_ONLY or CUSTOM (how the world shows prices).
 * units: own units [{ code, name, copper }]; leave out to keep them.
 */
export const changeCurrencyMode = (campaignId, currencyMode, units) =>
    apiClient.put(`/api/campaigns/${campaignId}/currency-mode`, units === undefined ? { currencyMode } : { currencyMode, units });

/** Tree of one campaign: nodes { type, id, name, noteId, children }. */
export const getWorldTree = (campaignId) => apiClient.get(`/api/world/campaigns/${campaignId}/tree`);

/** Creates or updates the note of an entity (type: city, village, shop, clan, quest, npc). Answer { noteId }. */
export const saveEntityNote = (type, id, notes) =>
    apiClient.put(`/api/world/${type.toLowerCase()}/${id}/note`, { notes });

/** Notes that link to the note with [[title]]: [{ id, title, kind, snippet }]. */
export const getBacklinks = (noteId) => apiClient.get(`/api/notes/${noteId}/backlinks`);

/** All notes of the user (free and of entities) whose title or text contains the text. */
export const searchNotes = (text) => apiClient.get('/api/notes/search', { query: { q: text } });

/** New city, village, shop, clan or quest with only a name. parent: settlement { parentType, parentId } or none. */
export const createWorldEntry = (campaignId, entry) => apiClient.post(`/api/world/campaigns/${campaignId}/entries`, entry);

/** New name of a faction or settlement. Answer: the node. */
export const renameWorldEntry = (campaignId, type, id, name) =>
    apiClient.put(`/api/world/campaigns/${campaignId}/entries/${type.toLowerCase()}/${id}/name`, { name });

/** Deletes a faction or settlement; shops, clans and quests of a settlement stay without place. */
export const deleteWorldEntry = (campaignId, type, id) =>
    apiClient.delete(`/api/world/campaigns/${campaignId}/entries/${type.toLowerCase()}/${id}`);

/** The clan becomes the core of the faction (its note is appended to the faction note). */
export const mergeClanIntoFaction = (campaignId, factionId, clanId) =>
    apiClient.put(`/api/world/campaigns/${campaignId}/entries/faction/${factionId}/core-clan`, { clanId });

export const releaseCoreClan = (campaignId, factionId) =>
    apiClient.delete(`/api/world/campaigns/${campaignId}/entries/faction/${factionId}/core-clan`);

/** New place of an entry: NPC -> SHOP/CLAN; SHOP/CLAN/QUEST -> CITY/VILLAGE/CAMPAIGN (= without settlement). */
export const moveWorldEntry = (campaignId, type, id, parentType, parentId) =>
    apiClient.put(`/api/world/campaigns/${campaignId}/entries/${type.toLowerCase()}/${id}/parent`, { parentType, parentId });

/** Summary above the note: { type, id, fields: [{ key, label, kind: TEXT|NUMBER|PRICE|SELECT|READONLY, value, options }] }. */
export const getEntitySummary = (campaignId, type, id) =>
    apiClient.get(`/api/world/campaigns/${campaignId}/entries/${type.toLowerCase()}/${id}/summary`);

/** values: { key: value } of the changed fields; answer: the new summary. */
export const updateEntitySummary = (campaignId, type, id, values) =>
    apiClient.patch(`/api/world/campaigns/${campaignId}/entries/${type.toLowerCase()}/${id}/summary`, values);

/** New order of a quest line: questIds in order (each quest gets the one before it as previous quest). */
export const reorderQuestLine = (campaignId, questIds) =>
    apiClient.put(`/api/world/campaigns/${campaignId}/quest-lines`, { questIds });
