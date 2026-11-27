import { apiClient } from '@/core/framework/http/apiClient.js';

const AUTH_PATH = '/api/auth';
// Same timeout as the former NotesHandler HTTP client.
export const AUTH_TIMEOUT_MS = 5000;

const options = { timeoutMs: AUTH_TIMEOUT_MS };

export const login = (usernameOrEmail, password) =>
    apiClient.post(`${AUTH_PATH}/login`, { usernameOrEmail, password }, options);

export const register = (username, email, password) =>
    apiClient.post(`${AUTH_PATH}/register`, { username, email, password }, options);

export const checkUsername = (username) => apiClient.get(`${AUTH_PATH}/check-username/${username}`, options);

export const checkEmail = (email) => apiClient.get(`${AUTH_PATH}/check-email/${email}`, options);

/** @returns {Promise<{ enabled: boolean }>} login switch of the backend */
export const getAuthConfig = () => apiClient.get(`${AUTH_PATH}/config`, { ...options, auth: false });
