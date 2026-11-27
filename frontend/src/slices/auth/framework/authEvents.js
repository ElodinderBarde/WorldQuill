// apiClient runs outside React. This event tells the AuthProvider that the backend rejected the token.
const UNAUTHORIZED_EVENT = 'auth:unauthorized';

export const notifyUnauthorized = () => window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));

export function onUnauthorized(listener) {
    window.addEventListener(UNAUTHORIZED_EVENT, listener);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, listener);
}
