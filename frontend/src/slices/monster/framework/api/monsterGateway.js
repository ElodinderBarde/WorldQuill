import { apiClient } from '@/core/framework/http/apiClient.js';

const MONSTERS_PATH = '/api/monsters';

/** Monsters for pickers, without the ones that the user has hidden. */
export const getMonsters = () => apiClient.get(MONSTERS_PATH);

/** All monsters for the board, each with "hidden" (hidden by the current user). */
export const getMonsterCatalog = () => apiClient.get(`${MONSTERS_PATH}?withHidden=true`);

/** Hides the monster for the current user (hidden true) or shows it again. */
export const setMonsterHidden = (id, hidden) => apiClient.put(`${MONSTERS_PATH}/${id}/hidden`, { hidden });

export const createMonster = (monster) => apiClient.post(MONSTERS_PATH, monster);

export const getMonsterBooks = () => apiClient.get(`${MONSTERS_PATH}/books`);

export const getMonsterChallengeRatings = () => apiClient.get(`${MONSTERS_PATH}/challenge-ratings`);

export const getMonsterKeywords = () => apiClient.get(`${MONSTERS_PATH}/keywords`);

/** Source books as PDF that the user may open (own and shared): { books: [names], location: folder of the shared books }. */
export const getSourceBooks = () => apiClient.get(`${MONSTERS_PATH}/source-books`);

/** PDF of a source book as Blob, the own copy first (with login token, so it also works when the login is on). */
/** Only the pages of the monster (page1 to page3, ascending) as a small PDF; the server cuts them out of the book. */
export const getMonsterSourcePages = (monsterId) =>
    apiClient.get(`${MONSTERS_PATH}/${monsterId}/source-pages`, { responseType: 'blob' });

export const getSourceBookPdf = (bookName) =>
    apiClient.get(`${MONSTERS_PATH}/source-books/${encodeURIComponent(bookName)}`, { responseType: 'blob' });
