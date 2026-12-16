import { apiClient } from '@/core/framework/http/apiClient.js';

const AUTH_PATH = '/api/auth';
// Same timeout as the former NotesHandler HTTP client.
export const AUTH_TIMEOUT_MS = 5000;

const options = { timeoutMs: AUTH_TIMEOUT_MS };

export const login = (usernameOrEmail, password) =>
    apiClient.post(`${AUTH_PATH}/login`, { usernameOrEmail, password }, options);

export const register = (username, email, password, registrationCode) =>
    apiClient.post(`${AUTH_PATH}/register`, { username, email, password, registrationCode }, options);

export const checkUsername = (username) => apiClient.get(`${AUTH_PATH}/check-username/${username}`, options);

export const checkEmail = (email) => apiClient.get(`${AUTH_PATH}/check-email/${email}`, options);

/**
 * @returns {Promise<{ enabled: boolean, registrationOpen: boolean, passwordResetAvailable: boolean }>}
 *          login, registration and mail switches
 */
export const getAuthConfig = () => apiClient.get(`${AUTH_PATH}/config`, { ...options, auth: false });

// Without token: these pages work without login, and an error must not log out a session in another tab.
const publicOptions = { ...options, auth: false };

export const confirmEmail = (token) =>
    apiClient.post(`${AUTH_PATH}/email-confirmation`, { token }, publicOptions);

export const resendConfirmation = (email) =>
    apiClient.post(`${AUTH_PATH}/email-confirmation/resend`, { email }, publicOptions);

export const requestPasswordReset = (email) =>
    apiClient.post(`${AUTH_PATH}/password-reset/request`, { email }, publicOptions);

export const resetPassword = (token, newPassword) =>
    apiClient.post(`${AUTH_PATH}/password-reset`, { token, newPassword }, publicOptions);

/** Token of the read-only demo account of the landing page (like login). */
export const demoLogin = () => apiClient.post(`${AUTH_PATH}/demo`, {}, publicOptions);
