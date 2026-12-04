import { apiClient } from '@/core/framework/http/apiClient.js';

const SUPPORT_PATH = '/api/support';
const conversationPath = (userId) => `${SUPPORT_PATH}/conversations/${userId}`;

/** { userId, admin, unread }: userId names the own conversation. */
export const getSupportStatus = () => apiClient.get(`${SUPPORT_PATH}/status`);

/** Only ADMIN: [{ userId, username, lastMessageAt, unread }], newest first. */
export const getSupportConversations = () => apiClient.get(`${SUPPORT_PATH}/conversations`);

/** Oldest first: [{ id, text, fromAdmin, authorName, createdAt, read }]. */
export const getSupportMessages = (userId) => apiClient.get(`${conversationPath(userId)}/messages`);

/** The own conversation: to the operator; another conversation (ADMIN): to this user. */
export const writeSupportMessage = (userId, text) => apiClient.post(`${conversationPath(userId)}/messages`, { text });

/** Marks the messages of the other side as read. */
export const markSupportRead = (userId) => apiClient.put(`${conversationPath(userId)}/read`);
