import { useEffect, useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getChatUnread } from '../framework/api/chatGateway.js';
import { onChatRead } from './chatEvents.js';

// The navigation has no push connection (it would need one per room); half a minute is enough for a hint.
const POLL_INTERVAL_MS = 30_000;
const NONE = [];

/** Sum of the unread messages of other participants in the own open rooms; loads again after reading. */
export function useChatUnread() {
    const { data, reload } = useResource(getChatUnread, NONE);

    useEffect(() => {
        const timer = window.setInterval(() => {
            if (document.visibilityState === 'visible') reload();
        }, POLL_INTERVAL_MS);
        const stopListening = onChatRead(reload);
        return () => {
            window.clearInterval(timer);
            stopListening();
        };
    }, [reload]);

    return useMemo(() => (data ?? NONE).reduce((sum, room) => sum + room.unread, 0), [data]);
}
