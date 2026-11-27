import { apiClient } from '@/core/framework/http/apiClient.js';

// The backend uses several spellings for shop paths (/api/shops, /api/ShopType, /api/City,
// /api/shopItems, /api/shop-items). They are kept exactly; see the refactoring report.
const SHOPS_PATH = '/api/shops';
const SHOP_ITEMS_PATH = '/api/shopItems';

export const getShops = () => apiClient.get(SHOPS_PATH);

export const getShopById = (shopId) => apiClient.get(`${SHOPS_PATH}/${shopId}`);

export const createShop = (shop) => apiClient.post(SHOPS_PATH, shop);

export const updateShopNotes = (shopId, notes) => apiClient.put(`${SHOPS_PATH}/${shopId}`, { notes });

export const getShopEmployees = (shopId) => apiClient.get(`${SHOPS_PATH}/${shopId}/employees`);

export const getShopCustomers = (shopId) => apiClient.get(`${SHOPS_PATH}/${shopId}/customers`);

export const getShopTypes = () => apiClient.get('/api/ShopType');

export const getCities = () => apiClient.get('/api/City');

export const getShopItems = (shopId) => apiClient.get(`${SHOP_ITEMS_PATH}/shop/${shopId}`);

export const addShopItems = (shopItems) => apiClient.post(`${SHOP_ITEMS_PATH}/addItems`, shopItems);

export const updateShopItemQuantity = (shopItemId, quantity) =>
    apiClient.put(`${SHOP_ITEMS_PATH}/${shopItemId}/quantity`, { quantity });

// The home page uses the hyphenated path. Whether the backend serves both paths is open.
export const updateShopItemQuantityHyphenPath = (shopItemId, quantity) =>
    apiClient.put(`/api/shop-items/${shopItemId}/quantity`, { quantity });
