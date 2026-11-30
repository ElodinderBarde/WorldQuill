import { API_BASE_URL, apiClient } from '@/core/framework/http/apiClient.js';

const PUBLIC_PATH = '/api/chat/public';
const SESSIONS_PATH = '/api/chat/sessions';
const TOKEN_HEADER = 'X-Chat-Token';
// Players have no login: the requests carry the token of the chat room, never the login token.
const withToken = (token) => ({ auth: false, headers: { [TOKEN_HEADER]: token } });

/** Answer { token, participantId, participantName, gameMaster, sessionId, sessionName, joinCode, participants }. */
export const joinChat = (code, name) => apiClient.post(`${PUBLIC_PATH}/join`, { code, name }, { auth: false });

export const getChatMe = (token) => apiClient.get(`${PUBLIC_PATH}/me`, withToken(token));

export const getChatMessages = (token, afterId) =>
    apiClient.get(`${PUBLIC_PATH}/messages`, { ...withToken(token), query: { after: afterId } });

/** recipientIds empty = to all. */
export const sendChatText = (token, text, recipientIds) =>
    apiClient.post(`${PUBLIC_PATH}/messages`, { text, recipientIds }, withToken(token));

/** Only the DM: picture (map, NPC) to all or to the recipients. */
export function sendChatImage(token, file, caption, recipientIds) {
    const form = new FormData();
    form.append('file', file);
    if (caption) form.append('caption', caption);
    recipientIds.forEach((id) => form.append('recipientIds', String(id)));
    return apiClient.post(`${PUBLIC_PATH}/images`, form, withToken(token));
}

export const getChatImage = (token, key) =>
    apiClient.get(`${PUBLIC_PATH}/images/${encodeURIComponent(key)}`, { ...withToken(token), responseType: 'blob' });

/** URL of the push connection (EventSource cannot send headers, so the token is a parameter). */
export const chatStreamUrl = (token) => `${API_BASE_URL}${PUBLIC_PATH}/stream?token=${encodeURIComponent(token)}`;

// DM (logged in)

export const getChatSessions = () => apiClient.get(SESSIONS_PATH);

export const openChatSession = (name) => apiClient.post(SESSIONS_PATH, { name });

export const getGameMasterAccess = (sessionId) => apiClient.post(`${SESSIONS_PATH}/${sessionId}/game-master-access`);

export const closeChatSession = (sessionId) => apiClient.put(`${SESSIONS_PATH}/${sessionId}/closed`);
