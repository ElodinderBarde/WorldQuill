import { apiClient } from '@/core/framework/http/apiClient.js';

const ADMIN_PATH = '/api/admin';

/** Every user: { role, admin, features: ['ITEM_BOARD', ...] }. */
export const getAccess = () => apiClient.get('/api/access');

/** Only ADMIN: [{ feature, active, everyone, roleGroup }]. roleGroup null: only admins. */
export const getFeatureFlags = () => apiClient.get(`${ADMIN_PATH}/features`);

export const updateFeatureFlag = (feature, { active, everyone, roleGroup }) =>
    apiClient.put(`${ADMIN_PATH}/features/${feature}`, { active, everyone, roleGroup });

/** Only ADMIN: [{ id, username, role, sharedListsBlocked }]. */
export const getAdminUsers = () => apiClient.get(`${ADMIN_PATH}/users`);

export const updateAdminUser = (id, { role, sharedListsBlocked }) =>
    apiClient.put(`${ADMIN_PATH}/users/${id}`, { role, sharedListsBlocked });

/** Only ADMIN: { currentVersion, latestVersion, sourceConfigured, updateAvailable }. */
export const getUpdateStatus = () => apiClient.get(`${ADMIN_PATH}/update`);

/** Entries of a shared list: GET /api/{resource}. */
export const getSharedListEntries = (resource) => apiClient.get(`/api/${resource}`);

/** Only ADMIN. 409: an NPC or a character still uses the entry. */
export const deleteSharedListEntry = (resource, id) => apiClient.delete(`/api/${resource}/${id}`);

/** Only ADMIN: [{ entry, createdBy, createdByName, hidden }]; createdBy null = unknown (entry from before V63). */
export const getSharedListAdminEntries = (resource) => apiClient.get(`/api/${resource}/admin`);

/** Only ADMIN: hides the entry for all users except its creator (hidden false: visible again). */
export const setSharedListEntryHidden = (resource, id, hidden) => apiClient.put(`/api/${resource}/${id}/hidden`, { hidden });

/** Only ADMIN: [{ userId, username, role, counts: { NOTES: 3, ... } }]. */
export const getUserStatistics = () => apiClient.get(`${ADMIN_PATH}/statistics`);
