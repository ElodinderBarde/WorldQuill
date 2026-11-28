import { apiClient } from '@/core/framework/http/apiClient.js';

const MONSTERS_PATH = '/api/monsters';

export const getMonsters = () => apiClient.get(MONSTERS_PATH);

export const createMonster = (monster) => apiClient.post(MONSTERS_PATH, monster);

export const getMonsterBooks = () => apiClient.get(`${MONSTERS_PATH}/books`);

export const getMonsterChallengeRatings = () => apiClient.get(`${MONSTERS_PATH}/challenge-ratings`);

export const getMonsterKeywords = () => apiClient.get(`${MONSTERS_PATH}/keywords`);

/** Available source books as PDF: { books: [names], location: folder on the server }. */
export const getSourceBooks = () => apiClient.get(`${MONSTERS_PATH}/source-books`);

/** PDF of a source book as Blob (with login token, so it also works when the login is on). */
export const getSourceBookPdf = (bookName) =>
    apiClient.get(`${MONSTERS_PATH}/source-books/${encodeURIComponent(bookName)}`, { responseType: 'blob' });
