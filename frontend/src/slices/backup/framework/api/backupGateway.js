import { apiClient } from '@/core/framework/http/apiClient.js';

const BACKUP_PATH = '/api/backup';
// The ZIP can take a while: all tables, images included.
const BACKUP_TIMEOUT_MS = 120_000;

/** Backup of the own account as ZIP (Blob). */
export const downloadBackup = () => apiClient.get(`${BACKUP_PATH}/export`, { responseType: 'blob', timeoutMs: BACKUP_TIMEOUT_MS });

/** Answer: { rowsPerTable: { table: count }, images, skippedRows }. 409 if the account already has worlds. */
export const uploadBackup = (file) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post(`${BACKUP_PATH}/import`, form, { timeoutMs: BACKUP_TIMEOUT_MS });
};
