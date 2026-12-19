import { apiClient } from '@/core/framework/http/apiClient.js';

const FOUNDRY_PATH = '/api/foundry';

/** { linked, online, world, linkedAt, foundryVersion, moduleVersion, user } */
export const getFoundryStatus = () => apiClient.get(`${FOUNDRY_PATH}/status`);

/** New coupling code { code, expiresAt } for the dialog in Foundry. */
export const createPairingCode = () => apiClient.post(`${FOUNDRY_PATH}/pairing`);

export const unlinkFoundry = () => apiClient.delete(`${FOUNDRY_PATH}/link`);

/** Answer { value } of the module; errors: 409 not connected, 422 error of Foundry, 504 no answer. */
export const sendFoundryCommand = (command, args) => apiClient.post(`${FOUNDRY_PATH}/commands`, { command, args });

/** Keeps a file (map picture) for the module; answer { fileId }. */
export function stageFoundryFile(blob, fileName) {
    const form = new FormData();
    form.append('file', blob, fileName);
    return apiClient.post(`${FOUNDRY_PATH}/files`, form);
}
