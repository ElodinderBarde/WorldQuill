import { apiClient } from '@/core/framework/http/apiClient.js';

const GAME_LOG_PATH = '/api/game-log';

/** Newest first: [{ id, campaignId, createdAt, kind, text }]. campaignId null: all worlds. */
export const getGameLog = (campaignId, limit) => apiClient.get(GAME_LOG_PATH, { query: { campaignId: campaignId ?? undefined, limit } });

/** kind: MANUAL or COMBAT_END; the other kinds come from the backend. */
export const addGameLogEntry = (entry) => apiClient.post(GAME_LOG_PATH, entry);

export const deleteGameLogEntry = (id) => apiClient.delete(`${GAME_LOG_PATH}/${id}`);

/** { days, total, byKind: [{ kind, count }], byDay: [{ day, count }] } */
export const getGameLogStatistics = (campaignId, days) => apiClient.get(`${GAME_LOG_PATH}/statistics`, { query: { campaignId: campaignId ?? undefined, days } });
