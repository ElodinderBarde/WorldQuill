import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getAuthConfig } from '../framework/api/authGateway.js';

/**
 * Login and registration switches of the backend. While it loads, loginRequired is undefined.
 * If the backend cannot be reached, the login is treated as required and the registration as closed (fail closed).
 */
export function useAuthConfig() {
    const { data, error } = useResource(getAuthConfig);
    if (error) return { loginRequired: true, registrationOpen: false, passwordResetAvailable: false };
    return {
        loginRequired: data ? data.enabled : undefined,
        registrationOpen: data?.registrationOpen === true,
        passwordResetAvailable: data?.passwordResetAvailable === true,
    };
}
