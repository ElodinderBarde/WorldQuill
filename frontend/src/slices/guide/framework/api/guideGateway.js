import { apiClient } from '@/core/framework/http/apiClient.js';

const GUIDE_PATH = '/api/guide';

/** { pages: [{ id, folderPath, title }], hidden, editable }. */
export const getGuide = () => apiClient.get(GUIDE_PATH);

/** { id, folderPath, title, content, updatedAt }. */
export const getGuidePage = (id) => apiClient.get(`${GUIDE_PATH}/${id}`);

/** Target of a wiki link; fails with 404 when no page has this title. */
export const getGuidePageByTitle = (title) => apiClient.get(`${GUIDE_PATH}/by-title`, { query: { title } });

/** page: { folderPath, title, content }; only ADMIN. */
export const createGuidePage = (page) => apiClient.post(GUIDE_PATH, page);

export const updateGuidePage = (id, page) => apiClient.put(`${GUIDE_PATH}/${id}`, page);

export const deleteGuidePage = (id) => apiClient.delete(`${GUIDE_PATH}/${id}`);

/** Hides the guide in the notes tree of the current user (hidden true) or shows it again. */
export const setGuideHidden = (hidden) => apiClient.put(`${GUIDE_PATH}/hidden`, { hidden });
