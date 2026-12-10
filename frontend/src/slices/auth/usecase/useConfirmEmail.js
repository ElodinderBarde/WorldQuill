import { useEffect, useRef, useState } from 'react';
import { confirmEmail } from './authService.js';
import { useLinkToken } from './useLinkToken.js';

export const CONFIRMATION_STATE = { SENDING: 'sending', DONE: 'done', FAILED: 'failed' };

const MISSING_TOKEN = 'Der Link ist unvollständig. Öffne ihn direkt aus der E-Mail.';

/** Sends the token of the link once. */
export function useConfirmEmail() {
    const token = useLinkToken();
    const [state, setState] = useState(token ? CONFIRMATION_STATE.SENDING : CONFIRMATION_STATE.FAILED);
    const [message, setMessage] = useState(token ? '' : MISSING_TOKEN);
    // StrictMode runs the effect twice; the token works only once, so the second request would fail.
    const sent = useRef(false);

    useEffect(() => {
        if (!token || sent.current) return;
        sent.current = true;
        confirmEmail(token)
            .then(() => setState(CONFIRMATION_STATE.DONE))
            .catch((err) => {
                setMessage(err.message);
                setState(CONFIRMATION_STATE.FAILED);
            });
    }, [token]);

    return { state, message };
}
