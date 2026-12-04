import { useEffect } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getSupportStatus } from '../framework/api/supportGateway.js';
import { onSupportChange } from './supportEvents.js';

// New messages arrive without push; one request per minute is enough for support questions.
const POLL_INTERVAL_MS = 60_000;
const UNKNOWN = { userId: null, admin: false, unread: 0 };

/** { userId, admin, unread } of the current user; loads again every minute and after a change in the panel. */
export function useSupportStatus() {
    const { data, reload } = useResource(getSupportStatus, UNKNOWN);

    useEffect(() => {
        const timer = window.setInterval(() => {
            if (document.visibilityState === 'visible') reload();
        }, POLL_INTERVAL_MS);
        const stopListening = onSupportChange(reload);
        return () => {
            window.clearInterval(timer);
            stopListening();
        };
    }, [reload]);

    return data ?? UNKNOWN;
}
