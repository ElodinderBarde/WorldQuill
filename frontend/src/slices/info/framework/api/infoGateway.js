import { apiClient } from '@/core/framework/http/apiClient.js';

const INFO_PATH = '/api/info';
const FEEDBACK_PATH = `${INFO_PATH}/feedback`;

export const INFO_TEXT_KEY = { IN_WORK: 'IN_WORK' };

/** Answer { content, updatedAt, editable }. */
export const getInfoText = (key) => apiClient.get(`${INFO_PATH}/texts/${key}`);

/** Only ADMIN. */
export const updateInfoText = (key, content) => apiClient.put(`${INFO_PATH}/texts/${key}`, { content });

/**
 * Newest first: [{ id, kind, page, text, authorName, createdAt, seen, votes, votedByMe, mayVote, mayDelete,
 * mayModerate, comments: [{ id, text, authorName, createdAt }] }].
 */
export const getFeedback = () => apiClient.get(FEEDBACK_PATH);

/** page: key of FEEDBACK_PAGE or null (general). */
export const addFeedback = (kind, page, text) => apiClient.post(FEEDBACK_PATH, { kind, page, text });

/** The author or ADMIN. */
export const deleteFeedback = (id) => apiClient.delete(`${FEEDBACK_PATH}/${id}`);

/** Not for the own entry. */
export const setFeedbackVote = (id, voted) =>
    voted ? apiClient.put(`${FEEDBACK_PATH}/${id}/vote`) : apiClient.delete(`${FEEDBACK_PATH}/${id}/vote`);

/** Only ADMIN. */
export const setFeedbackSeen = (id, seen) => apiClient.put(`${FEEDBACK_PATH}/${id}/seen`, { seen });

/** Only ADMIN. */
export const addFeedbackComment = (id, text) => apiClient.post(`${FEEDBACK_PATH}/${id}/comments`, { text });

/** Only ADMIN. */
export const deleteFeedbackComment = (commentId) => apiClient.delete(`${FEEDBACK_PATH}/comments/${commentId}`);
