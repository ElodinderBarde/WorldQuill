import { apiClient } from '@/core/framework/http/apiClient.js';

const REPUTATIONS_PATH = '/api/reputations';
const RELATIONS_PATH = '/api/clan-relations';

export const getReputations = () => apiClient.get(REPUTATIONS_PATH);

export const getReputationEvents = (reputationId) => apiClient.get(`${REPUTATIONS_PATH}/${reputationId}/events`);

/** Body: { reputationId | clanId, playerCharacterId, change, reason, spread }. Answer: effects; nothing is saved. */
export const previewReputationChange = (change) => apiClient.post(`${REPUTATIONS_PATH}/changes/preview`, change);

export const applyReputationChange = (change) => apiClient.post(`${REPUTATIONS_PATH}/changes`, change);

/** Factions of the World view (political and religious): [{ id, name, kind, campaignId, coreClanId }]. coreClanId: the clan that is
 * the same group as the faction ("Kern-Clan"). */
export const getFactions = () => apiClient.get('/api/factions');

/** Places the clan under a faction; factionId null = no faction. */
export const setClanFaction = (clanId, factionId) => apiClient.put(`/api/factions/clans/${clanId}`, { factionId });

export const deleteReputation = (reputationId) => apiClient.delete(`${REPUTATIONS_PATH}/${reputationId}`);

/** One booking of the history; the backend also removes the bookings it caused and calculates the values again. */
export const deleteReputationEvent = (eventId) => apiClient.delete(`${REPUTATIONS_PATH}/events/${eventId}`);

export const getClanRelations = () => apiClient.get(RELATIONS_PATH);

/** Body: { sourceClanId, targetClanId, relation, notes }. */
export const setClanRelation = (relation) => apiClient.put(RELATIONS_PATH, relation);

export const deleteClanRelation = (firstClanId, secondClanId) =>
    apiClient.delete(`${RELATIONS_PATH}/${firstClanId}/${secondClanId}`);

const GRAPH_POSITIONS_PATH = '/api/relation-graph/positions';

/** Node positions the user chose in the relation graph: [{ clanId, factionId, x, y }]. */
export const getGraphPositions = () => apiClient.get(GRAPH_POSITIONS_PATH);

/** Body: { clanId | factionId, x, y }; replaces an earlier position of the node. */
export const saveGraphPosition = (position) => apiClient.put(GRAPH_POSITIONS_PATH, position);

/** All nodes back to the automatic layout. */
export const resetGraphPositions = () => apiClient.delete(GRAPH_POSITIONS_PATH);
