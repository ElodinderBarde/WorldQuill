import { apiClient } from '@/core/framework/http/apiClient.js';

const AUTH_PATH = '/api/auth';
// Without token: the landing page works without login.
const publicOptions = { timeoutMs: 10000, auth: false };

/** @returns {Promise<{ demoAvailable: boolean, contactAvailable: boolean }>} */
export const getLandingConfig = () => apiClient.get(`${AUTH_PATH}/landing`, publicOptions);

/** @returns {Promise<{ message: string }>} */
export const sendContactRequest = ({ name, email, message, website }) =>
    apiClient.post(`${AUTH_PATH}/contact`, { name, email, message, website }, publicOptions);
