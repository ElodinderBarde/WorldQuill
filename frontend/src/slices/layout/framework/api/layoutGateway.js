import { apiClient } from '@/core/framework/http/apiClient.js';

const LAYOUTS_PATH = '/api/layouts';

export const LAYOUT_PAGE = { HOME: 'HOME', DASHBOARD: 'DASHBOARD' };

/** Answer { page, positions: [{ id, x, y, w, h, hidden }] }; positions empty = default layout of the page. */
export const getGridLayout = (page) => apiClient.get(`${LAYOUTS_PATH}/${page}`);

export const saveGridLayout = (page, positions) => apiClient.put(`${LAYOUTS_PATH}/${page}`, positions);

export const resetGridLayout = (page) => apiClient.delete(`${LAYOUTS_PATH}/${page}`);
