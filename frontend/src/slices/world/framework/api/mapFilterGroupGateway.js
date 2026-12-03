import { apiClient } from '@/core/framework/http/apiClient.js';

const PATH = '/api/map-filter-groups';

/** [{ id, name, flags: ['taverne', ...] }], sorted by name; per user, for every map. */
export const getMapFilterGroups = () => apiClient.get(PATH);

/** group: { name, flags } */
export const createMapFilterGroup = (group) => apiClient.post(PATH, group);

export const updateMapFilterGroup = (groupId, group) => apiClient.put(`${PATH}/${groupId}`, group);

export const deleteMapFilterGroup = (groupId) => apiClient.delete(`${PATH}/${groupId}`);
