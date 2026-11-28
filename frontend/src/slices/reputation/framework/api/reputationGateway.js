import { apiClient } from '@/core/framework/http/apiClient.js';

const REPUTATIONS_PATH = '/api/reputations';
const RELATIONS_PATH = '/api/clan-relations';

export const getReputations = () => apiClient.get(REPUTATIONS_PATH);

export const getReputationEvents = (reputationId) => apiClient.get(`${REPUTATIONS_PATH}/${reputationId}/events`);

/** Body: { reputationId | clanId, playerCharacterId, change, reason, spread }. Answer: effects; nothing is saved. */
export const previewReputationChange = (change) => apiClient.post(`${REPUTATIONS_PATH}/changes/preview`, change);

export const applyReputationChange = (change) => apiClient.post(`${REPUTATIONS_PATH}/changes`, change);

export const deleteReputation = (reputationId) => apiClient.delete(`${REPUTATIONS_PATH}/${reputationId}`);

export const getClanRelations = () => apiClient.get(RELATIONS_PATH);

/** Body: { sourceClanId, targetClanId, relation, notes }. */
export const setClanRelation = (relation) => apiClient.put(RELATIONS_PATH, relation);

export const deleteClanRelation = (firstClanId, secondClanId) =>
    apiClient.delete(`${RELATIONS_PATH}/${firstClanId}/${secondClanId}`);
