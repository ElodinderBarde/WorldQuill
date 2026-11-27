import { apiClient } from '@/core/framework/http/apiClient.js';

const ITEMS_PATH = '/api/items';

export const getItems = () => apiClient.get(ITEMS_PATH);

export const createItem = (item) => apiClient.post(ITEMS_PATH, item);

export const getItemResources = () => apiClient.get(`${ITEMS_PATH}/resources`);

export const getItemTypes = () => apiClient.get(`${ITEMS_PATH}/types`);

export const getItemRarities = () => apiClient.get(`${ITEMS_PATH}/rarities`);
