import { apiClient } from '@/core/framework/http/apiClient.js';

const ITEMS_PATH = '/api/items';

/** Items for pickers (inventory, shop), without the ones that the user has hidden. */
export const getItems = () => apiClient.get(ITEMS_PATH);

/** All items for the board, each with "hidden" (hidden by the current user). */
export const getItemCatalog = () => apiClient.get(`${ITEMS_PATH}?withHidden=true`);

/** Hides the item for the current user (hidden true) or shows it again. */
export const setItemHidden = (id, hidden) => apiClient.put(`${ITEMS_PATH}/${id}/hidden`, { hidden });

/** Own price of the current user in copper pieces. Answer: the item with priceCopper, catalogPriceCopper, ownPrice. */
export const setOwnItemPrice = (id, priceCopper) => apiClient.put(`${ITEMS_PATH}/${id}/price`, { priceCopper });

/** Removes the own price: the catalog price applies again. Answer: the item. */
export const resetOwnItemPrice = (id) => apiClient.delete(`${ITEMS_PATH}/${id}/price`);

/** item.priceCopper is the catalog price of the new item. */
export const createItem = (item) => apiClient.post(ITEMS_PATH, item);

export const getItemResources = () => apiClient.get(`${ITEMS_PATH}/resources`);

export const getItemTypes = () => apiClient.get(`${ITEMS_PATH}/types`);

export const getItemRarities = () => apiClient.get(`${ITEMS_PATH}/rarities`);
