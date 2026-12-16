import { apiClient } from '@/core/framework/http/apiClient.js';

/** Stock presets (resource shop/stock-presets.json): [{ key, label, shopTypes, items: [{ itemType, rarity, quantity }] }]. */
export const getStockPresets = () => apiClient.get('/api/shop-stock-presets');
