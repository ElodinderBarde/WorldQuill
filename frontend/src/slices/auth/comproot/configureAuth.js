import { configureApiAuth } from '@/core/framework/http/apiClient.js';
import { clearAuthToken, getAuthToken } from '../framework/authTokenStore.js';
import { notifyUnauthorized } from '../framework/authEvents.js';

/** Registers the token store as auth source of apiClient. A 401 removes the token and logs the user out. */
export function configureAuth() {
    configureApiAuth({
        getToken: getAuthToken,
        onUnauthorized: () => {
            clearAuthToken();
            notifyUnauthorized();
        },
    });
}
