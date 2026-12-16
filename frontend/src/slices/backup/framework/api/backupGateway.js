import { apiClient } from '@/core/framework/http/apiClient.js';

const BACKUP_PATH = '/api/backup';
// The ZIP can take a while: all tables, images included.
const BACKUP_TIMEOUT_MS = 120_000;

/** Backup of the own account as ZIP (Blob). */
export const downloadBackup = () => apiClient.get(`${BACKUP_PATH}/export`, { responseType: 'blob', timeoutMs: BACKUP_TIMEOUT_MS });

const fileForm = (file) => {
    const form = new FormData();
    form.append('file', file);
    return form;
};

/**
 * What the file holds: { formatVersion, createdAt, parts: [{ part, label, rows, rowsPerTable, uses }], images, files,
 * existingWorlds, sameNameWorlds }. Writes nothing.
 */
export const previewBackup = (file) => apiClient.post(`${BACKUP_PATH}/preview`, fileForm(file), { timeoutMs: BACKUP_TIMEOUT_MS });

/** Imports the chosen parts in addition to the data of the account. Answer: { rowsPerTable: { table: count }, images, skippedRows }. */
export const uploadBackup = (file, parts) => {
    const form = fileForm(file);
    parts.forEach((part) => form.append('parts', part));
    return apiClient.post(`${BACKUP_PATH}/import`, form, { timeoutMs: BACKUP_TIMEOUT_MS });
};
