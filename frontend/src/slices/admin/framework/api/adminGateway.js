import { apiClient } from '@/core/framework/http/apiClient.js';

const ADMIN_PATH = '/api/admin';

/** Every user: { role, admin, features: ['ITEM_BOARD', ...] }. */
export const getAccess = () => apiClient.get('/api/access');

/** Only ADMIN: [{ feature, active, everyone, roleGroup }]. roleGroup null: only admins. */
export const getFeatureFlags = () => apiClient.get(`${ADMIN_PATH}/features`);

export const updateFeatureFlag = (feature, { active, everyone, roleGroup }) =>
    apiClient.put(`${ADMIN_PATH}/features/${feature}`, { active, everyone, roleGroup });

/** Only ADMIN: [{ id, username, role, sharedListsBlocked, template, readOnly }]. */
export const getAdminUsers = () => apiClient.get(`${ADMIN_PATH}/users`);

export const updateAdminUser = (id, { role, sharedListsBlocked, readOnly }) =>
    apiClient.put(`${ADMIN_PATH}/users/${id}`, { role, sharedListsBlocked, readOnly });

/** Only ADMIN: { count, windowMinutes, users: [{ username, lastRequest }] }, the latest request first. */
export const getActiveUsers = () => apiClient.get(`${ADMIN_PATH}/active-users`);

/** Only ADMIN: { currentVersion, latestVersion, sourceConfigured, updateAvailable }. */
export const getUpdateStatus = () => apiClient.get(`${ADMIN_PATH}/update`);

// The copy exports the template and imports it: it can take a while.
const TEMPLATE_COPY_TIMEOUT_MS = 120_000;

/** Adds the data of the template account to the account (merge). Answer: { rows, images, skippedRows }. */
export const copyTemplateTo = (userId) =>
    apiClient.post(`${ADMIN_PATH}/users/${userId}/template-copy`, null, { timeoutMs: TEMPLATE_COPY_TIMEOUT_MS });

/**
 * Login log: { attempts: [{ id, attemptedAt, username, outcome, failed, ip, browser }], failuresLastDay, lockedNames }.
 */
export const getLoginOverview = (failedOnly) => apiClient.get(`${ADMIN_PATH}/logins?failedOnly=${failedOnly}`);

/** Lifts the lock of a name after failed logins. */
export const unlockLogin = (username) => apiClient.post(`${ADMIN_PATH}/logins/unlock`, { username });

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

// Shop types and job positions (admin page, section "Ladentypen und Positionen"). Only ADMIN.
// Every call answers with the whole catalog: { shopTypes: [{ id, name, positionIds, shopCount, ruleCount }],
// positions: [{ id, name }] }, both sorted by name.
export const getShopCatalog = () => apiClient.get(`${ADMIN_PATH}/shop-catalog`);

/** 409: the name exists already (case and accents do not count). */
export const createShopType = (name) => apiClient.post(`${ADMIN_PATH}/shop-types`, { name });

export const renameShopType = (id, name) => apiClient.put(`${ADMIN_PATH}/shop-types/${id}`, { name });

/** 409: shops or settlement rules (of any user) still use the type. */
export const deleteShopType = (id) => apiClient.delete(`${ADMIN_PATH}/shop-types/${id}`);

export const linkJobPosition = (shopTypeId, positionId) =>
    apiClient.put(`${ADMIN_PATH}/shop-types/${shopTypeId}/positions/${positionId}`);

export const unlinkJobPosition = (shopTypeId, positionId) =>
    apiClient.delete(`${ADMIN_PATH}/shop-types/${shopTypeId}/positions/${positionId}`);

/** 409: the name exists already. */
export const createJobPosition = (name) => apiClient.post(`${ADMIN_PATH}/job-positions`, { name });

export const renameJobPosition = (id, name) => apiClient.put(`${ADMIN_PATH}/job-positions/${id}`, { name });

/** Also removes the position from every shop type. */
export const deleteJobPosition = (id) => apiClient.delete(`${ADMIN_PATH}/job-positions/${id}`);
