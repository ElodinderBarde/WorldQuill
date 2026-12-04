import { apiClient } from '@/core/framework/http/apiClient.js';

const MONSTERS_PATH = '/api/monsters';

export const getMonsters = () => apiClient.get(MONSTERS_PATH);

export const createMonster = (monster) => apiClient.post(MONSTERS_PATH, monster);

export const getMonsterBooks = () => apiClient.get(`${MONSTERS_PATH}/books`);

export const getMonsterChallengeRatings = () => apiClient.get(`${MONSTERS_PATH}/challenge-ratings`);

export const getMonsterKeywords = () => apiClient.get(`${MONSTERS_PATH}/keywords`);

/** Source books as PDF that the user may open (own and shared): { books: [names], location: folder of the shared books }. */
export const getSourceBooks = () => apiClient.get(`${MONSTERS_PATH}/source-books`);

/** PDF of a source book as Blob, the own copy first (with login token, so it also works when the login is on). */
export const getSourceBookPdf = (bookName) =>
    apiClient.get(`${MONSTERS_PATH}/source-books/${encodeURIComponent(bookName)}`, { responseType: 'blob' });
