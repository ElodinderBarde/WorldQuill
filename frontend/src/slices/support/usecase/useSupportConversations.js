import { useCallback, useEffect } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getSupportConversations } from '../framework/api/supportGateway.js';
import { onSupportChange } from './supportEvents.js';

const NONE = [];
const nothing = () => Promise.resolve(NONE);

/** Only for the operator: all conversations, newest first; loads again after a change in the panel. */
export function useSupportConversations(enabled) {
    const load = useCallback(() => (enabled ? getSupportConversations() : nothing()), [enabled]);
    const { data, reload, error } = useResource(load, NONE);

    useEffect(() => (enabled ? onSupportChange(reload) : undefined), [enabled, reload]);

    return { conversations: Array.isArray(data) ? data : NONE, error: error?.message ?? null };
}
