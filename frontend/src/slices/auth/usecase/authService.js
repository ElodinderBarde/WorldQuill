import * as authGateway from '../framework/api/authGateway.js';
import { clearAuthToken, getAuthToken, setAuthToken } from '../framework/authTokenStore.js';

const MIN_USERNAME_LENGTH = 3;
const MIN_EMAIL_LENGTH = 5;

/** Logs in and stores the token. apiClient sends it with every request that has auth: true. */
export async function loginUser(usernameOrEmail, password) {
    const data = await authGateway.login(usernameOrEmail, password);
    if (!data?.token) throw new Error('No token received from backend');

    setAuthToken(data.token);
    return data;
}

/** Logs into the demo account (read only) and stores the token. */
export async function loginDemoUser() {
    const data = await authGateway.demoLogin();
    if (!data?.token) throw new Error('No token received from backend');

    setAuthToken(data.token);
    return data;
}

export function logoutUser() {
    clearAuthToken();
}

export function isAuthenticated() {
    return Boolean(getAuthToken());
}

/** @returns {Promise<{ username: string, emailConfirmationRequired: boolean }>} */
export function registerUser(username, email, password, registrationCode) {
    return authGateway.register(username, email, password, registrationCode);
}

export const confirmEmail = (token) => authGateway.confirmEmail(token);

export const resendConfirmation = (email) => authGateway.resendConfirmation(email);

export const requestPasswordReset = (email) => authGateway.requestPasswordReset(email);

export const resetPassword = (token, newPassword) => authGateway.resetPassword(token, newPassword);

/** @returns {Promise<{ available: boolean }|null>} null when the input is too short or the check fails */
export async function checkUsernameAvailable(username) {
    if (!username || username.length < MIN_USERNAME_LENGTH) return null;
    try {
        return await authGateway.checkUsername(username);
    } catch (err) {
        console.error('Username check failed:', err);
        return null;
    }
}

export async function checkEmailAvailable(email) {
    if (!email || email.length < MIN_EMAIL_LENGTH) return null;
    try {
        return await authGateway.checkEmail(email);
    } catch (err) {
        console.error('Email check failed:', err);
        return null;
    }
}
