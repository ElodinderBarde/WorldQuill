import { apiClient } from '@/core/framework/http/apiClient.js';

/** [{ id, factionId, npcId, npcName, role, title }]; representatives first. */
export const getFactionMembers = (factionId) => apiClient.get(`/api/factions/${factionId}/members`);

/** role: REPRESENTATIVE or MEMBER. */
export const addFactionMember = (factionId, { npcId, role, title }) =>
    apiClient.post(`/api/factions/${factionId}/members`, { npcId, role, title });

export const updateFactionMember = (memberId, { role, title }) =>
    apiClient.put(`/api/faction-members/${memberId}`, { role, title });

export const removeFactionMember = (memberId) => apiClient.delete(`/api/faction-members/${memberId}`);
