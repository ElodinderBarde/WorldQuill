import { apiClient } from '@/core/framework/http/apiClient.js';

// Positions of shop employees: global ones (admin page) and own ones of the user.
const POSITIONS_PATH = '/api/shop-employees';

/** [{ id, position, global }], sorted by name. global false: own position ("eigene"). */
export const getShopPositions = () => apiClient.get(POSITIONS_PATH);

/** New own position; 409 if the user sees a position with this name already. Answer: { id, position, global }. */
export const createOwnShopPosition = (name) => apiClient.post(POSITIONS_PATH, { name });

export const renameOwnShopPosition = (id, name) => apiClient.put(`${POSITIONS_PATH}/${id}`, { name });

/** 409 while an NPC has the position. */
export const deleteOwnShopPosition = (id) => apiClient.delete(`${POSITIONS_PATH}/${id}`);
