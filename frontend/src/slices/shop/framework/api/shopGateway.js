import { apiClient } from '@/core/framework/http/apiClient.js';

const SHOPS_PATH = '/api/shops';
const SHOP_ITEMS_PATH = '/api/shop-items';

export const getShops = () => apiClient.get(SHOPS_PATH);

export const getShopById = (shopId) => apiClient.get(`${SHOPS_PATH}/${shopId}`);

export const createShop = (shop) => apiClient.post(SHOPS_PATH, shop);

/** Deletes one shop with stock, relations and interior; its NPCs stay. */
export const deleteShop = (shopId) => apiClient.delete(`${SHOPS_PATH}/${shopId}`);

/** Deletes the chosen shops; answer { count }. */
export const deleteShops = (shopIds) => apiClient.post(`${SHOPS_PATH}/bulk-delete`, { shopIds });

/** Staff, customers and stock per shop: [{ shopId, employees, customers, itemEntries, itemQuantity }]. */
export const getShopCounts = () => apiClient.get(`${SHOPS_PATH}/counts`);

/** Returns the updated ShopDTO. */
export const updateShopNotes = (shopId, notes) => apiClient.put(`${SHOPS_PATH}/${shopId}/notes`, { notes });

export const getShopEmployees = (shopId) => apiClient.get(`${SHOPS_PATH}/${shopId}/employees`);

export const getShopCustomers = (shopId) => apiClient.get(`${SHOPS_PATH}/${shopId}/customers`);

export const getShopTypes = () => apiClient.get('/api/shop-types');

export const getShopItems = (shopId) => apiClient.get(`${SHOP_ITEMS_PATH}/by-shop/${shopId}`);

export const addShopItems = (shopItems) => apiClient.post(SHOP_ITEMS_PATH, shopItems);

export const updateShopItemQuantity = (shopItemId, quantity) =>
    apiClient.put(`${SHOP_ITEMS_PATH}/${shopItemId}/quantity`, { quantity });
