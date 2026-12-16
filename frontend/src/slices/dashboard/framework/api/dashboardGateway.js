import { apiClient } from '@/core/framework/http/apiClient.js';

const DASHBOARD_PATH = '/api/dashboard';

/** All figures [{ figure, countedValue, storedValue, total, perWorld, counted }]; campaignId null: all worlds. */
export const getDashboardFigures = (campaignId) => apiClient.get(campaignId == null ? DASHBOARD_PATH : `${DASHBOARD_PATH}?campaignId=${campaignId}`);

/** Adds delta (also negative) to the figure in the world. Answer: the new value of the figure in this world. */
export const adjustDashboardFigure = (figure, campaignId, delta) => apiClient.post(`${DASHBOARD_PATH}/${figure}/adjust`, { campaignId, delta });
