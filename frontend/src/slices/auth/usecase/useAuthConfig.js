import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getAuthConfig } from '../framework/api/authGateway.js';

/**
 * Login switch of the backend. While it loads, loginRequired is undefined.
 * If the backend cannot be reached, the login is treated as required (fail closed).
 */
export function useAuthConfig() {
    const { data, error } = useResource(getAuthConfig);
    if (error) return { loginRequired: true };
    return { loginRequired: data ? data.enabled : undefined };
}
