import { apiClient } from '@/core/framework/http/apiClient.js';

// Notes and folders belong to the logged-in user: every request sends the bearer token.
// Same timeout as the former NotesHandler HTTP client.
const NOTES_TIMEOUT_MS = 5000;
const options = { auth: true, timeoutMs: NOTES_TIMEOUT_MS };

export const getFolderTree = () => apiClient.get('/api/folders/tree', options);

export const createFolder = (name, parentId) => apiClient.post('/api/folders', { name, parentId }, options);

/** Top folder of a faction (World tree): no parent folder. */
export const createFactionFolder = (name, factionId) => apiClient.post('/api/folders', { name, parentId: null, factionId }, options);

export const renameFolder = (folderId, name) => apiClient.patch(`/api/folders/${folderId}`, { name }, options);

export const moveFolder = (folderId, parentId) => apiClient.patch(`/api/folders/${folderId}/parent`, { parentId }, options);

export const deleteFolder = (folderId) => apiClient.delete(`/api/folders/${folderId}`, options);

export const getNote = (noteId) => apiClient.get(`/api/notes/${noteId}`, options);

export const getNoteByTitle = (title) => apiClient.get(`/api/notes/by-title/${encodeURIComponent(title)}`, options);

export const createNote = (title, folderId) => apiClient.post('/api/notes', { title, content: '', folderId }, options);

export const updateNote = (noteId, title, content) => apiClient.put(`/api/notes/${noteId}`, { title, content }, options);

export const renameNote = (noteId, title) => apiClient.patch(`/api/notes/${noteId}`, { title }, options);

export const moveNote = (noteId, folderId) => apiClient.patch(`/api/notes/${noteId}/folder`, { folderId }, options);

export const deleteNote = (noteId) => apiClient.delete(`/api/notes/${noteId}`, options);

// Recycle bin: deleted free notes and folders stay 24 hours and can be restored.

/** [{ id, itemType: FOLDER|NOTE, title, noteCount, deletedAt, expiresAt }], newest first. */
export const getTrash = () => apiClient.get('/api/notes-trash', options);

export const moveToTrash = (folderIds, noteIds) => apiClient.post('/api/notes-trash', { folderIds, noteIds }, options);

/** Answer { itemType, id, folderId }: the new id and the folder of the restored item. */
export const restoreFromTrash = (trashItemId) => apiClient.post(`/api/notes-trash/${trashItemId}/restore`, undefined, options);

export const deleteFromTrash = (trashItemId) => apiClient.delete(`/api/notes-trash/${trashItemId}`, options);

// Kinds of own notes (categories of the user), chosen at the bottom right of a note in the World view.
export const getCategories = () => apiClient.get('/api/categories', options);

export const createCategory = (name) => apiClient.post('/api/categories', { name }, options);

export const setNoteCategory = (noteId, categoryId) => apiClient.put(`/api/notes/${noteId}`, { categoryId }, options);
