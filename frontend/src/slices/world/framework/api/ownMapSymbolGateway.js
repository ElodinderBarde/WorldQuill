import { apiClient } from '@/core/framework/http/apiClient.js';

const SYMBOLS_PATH = '/api/own-map-symbols';

/** [{ id, symbolKey, flag, name }]. */
export const getOwnMapSymbols = () => apiClient.get(SYMBOLS_PATH);

export const getOwnMapSymbolContent = (symbolKey) =>
    apiClient.get(`${SYMBOLS_PATH}/content`, { query: { key: symbolKey }, responseType: 'blob' });

/** file: PNG or WebP (Blob or File), at most 1 MB. */
export function uploadOwnMapSymbol(file, name, fileName) {
    const form = new FormData();
    form.append('file', file, fileName);
    form.append('name', name);
    return apiClient.post(SYMBOLS_PATH, form);
}

export const renameOwnMapSymbol = (id, name) => apiClient.put(`${SYMBOLS_PATH}/${id}/name`, { name });

export const deleteOwnMapSymbol = (id) => apiClient.delete(`${SYMBOLS_PATH}/${id}`);
