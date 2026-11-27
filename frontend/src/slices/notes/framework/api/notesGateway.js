import { apiClient } from '@/core/framework/http/apiClient.js';

// Notes and folders belong to the logged-in user: every request sends the bearer token.
// Same timeout as the former NotesHandler HTTP client.
const NOTES_TIMEOUT_MS = 5000;
const options = { auth: true, timeoutMs: NOTES_TIMEOUT_MS };

export const getFolderTree = () => apiClient.get('/api/folders/tree', options);

export const createFolder = (name, parentId) => apiClient.post('/api/folders', { name, parentId }, options);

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
