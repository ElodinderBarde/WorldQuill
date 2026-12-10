import { apiClient } from '@/core/framework/http/apiClient.js';

const ASSETS_PATH = '/api/map-assets';

/** Library of the user; mapType and section are optional filters. */
export const getMapAssets = ({ mapType, section } = {}) => apiClient.get(ASSETS_PATH, { query: { mapType, section } });

const dataPart = (data) => new Blob([JSON.stringify(data)], { type: 'application/json' });

/** data: AssetDataRequest; file: Blob or File (SVG, PNG, WebP). onProgress: see apiClient.upload. */
export function uploadMapAsset(data, file, fileName, onProgress) {
    const form = new FormData();
    form.append('data', dataPart(data));
    form.append('file', file, fileName);
    return apiClient.upload(ASSETS_PATH, form, { onProgress });
}

export const updateMapAsset = (assetId, data) => apiClient.put(`${ASSETS_PATH}/${assetId}`, data);

export function replaceMapAssetFile(assetId, file, fileName) {
    const form = new FormData();
    form.append('file', file, fileName);
    return apiClient.put(`${ASSETS_PATH}/${assetId}/file`, form);
}

export const deleteMapAsset = (assetId) => apiClient.delete(`${ASSETS_PATH}/${assetId}`);

export const saveMapAssetOrder = (section, assetIds) => apiClient.put(`${ASSETS_PATH}/order`, { section, assetIds });

/** File of a revision as Blob. With the revision number in the URL the browser may cache it for good. */
export const getMapAssetFile = (assetId, revision) =>
    apiClient.get(`${ASSETS_PATH}/${assetId}/file`, { query: { rev: revision }, responseType: 'blob' });

export const getMapAssetThumbnail = (assetId) => apiClient.get(`${ASSETS_PATH}/${assetId}/thumbnail`, { responseType: 'blob' });
