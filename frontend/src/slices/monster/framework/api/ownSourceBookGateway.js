import { apiClient } from '@/core/framework/http/apiClient.js';

const OWN_SOURCE_BOOKS_PATH = '/api/own-source-books';

/** { books: [{ id, name, sizeBytes, createdAt, available }], usedBytes, quotaBytes, maxFileBytes } */
export const getOwnSourceBooks = () => apiClient.get(OWN_SOURCE_BOOKS_PATH);

/** The same name replaces the book. onProgress({ phase, fraction }): see apiClient.upload. */
export const uploadOwnSourceBook = (name, file, onProgress) => {
    const form = new FormData();
    form.append('name', name);
    form.append('file', file);
    return apiClient.upload(OWN_SOURCE_BOOKS_PATH, form, { onProgress });
};

export const deleteOwnSourceBook = (id) => apiClient.delete(`${OWN_SOURCE_BOOKS_PATH}/${id}`);
