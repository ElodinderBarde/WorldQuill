import { apiClient } from '@/core/framework/http/apiClient.js';

const INFO_PATH = '/api/info';

export const INFO_TEXT_KEY = { IN_WORK: 'IN_WORK' };

/** Answer { content, updatedAt, editable }. */
export const getInfoText = (key) => apiClient.get(`${INFO_PATH}/texts/${key}`);

/** Only ADMIN. */
export const updateInfoText = (key, content) => apiClient.put(`${INFO_PATH}/texts/${key}`, { content });

/** Newest first: [{ id, kind, text, authorName, createdAt, mayDelete }]. */
export const getFeedback = () => apiClient.get(`${INFO_PATH}/feedback`);

export const addFeedback = (kind, text) => apiClient.post(`${INFO_PATH}/feedback`, { kind, text });

/** The author or ADMIN. */
export const deleteFeedback = (id) => apiClient.delete(`${INFO_PATH}/feedback/${id}`);
