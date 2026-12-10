import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { tokenFromHash } from './accountLink.js';

/**
 * Token of the mail link. Removes it from the address bar after reading,
 * so it is not in the browser history or on a screenshot.
 */
export function useLinkToken() {
    const location = useLocation();
    const [token] = useState(() => tokenFromHash(location.hash));

    useEffect(() => {
        if (window.location.hash) {
            window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
        }
    }, []);

    return token;
}
