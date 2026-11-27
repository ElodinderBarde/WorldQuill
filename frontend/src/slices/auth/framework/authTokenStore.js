import { loadText, removeKey, saveText } from '@/core/framework/storage/localStore.js';

const AUTH_TOKEN_KEY = 'authToken';

export const getAuthToken = () => loadText(AUTH_TOKEN_KEY);

export const setAuthToken = (token) => saveText(AUTH_TOKEN_KEY, token);

export const clearAuthToken = () => removeKey(AUTH_TOKEN_KEY);
