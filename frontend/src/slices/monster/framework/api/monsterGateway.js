import { apiClient } from '@/core/framework/http/apiClient.js';

const MONSTERS_PATH = '/api/monsters';

export const getMonsters = () => apiClient.get(MONSTERS_PATH);

export const createMonster = (monster) => apiClient.post(MONSTERS_PATH, monster);

export const getMonsterBooks = () => apiClient.get(`${MONSTERS_PATH}/books`);

export const getMonsterChallengeRatings = () => apiClient.get(`${MONSTERS_PATH}/challenge-ratings`);

export const getMonsterKeywords = () => apiClient.get(`${MONSTERS_PATH}/keywords`);
