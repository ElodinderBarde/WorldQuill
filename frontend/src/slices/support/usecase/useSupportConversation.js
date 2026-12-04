import { useCallback, useEffect, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getSupportMessages, markSupportRead, writeSupportMessage } from '../framework/api/supportGateway.js';
import { announceSupportChange } from './supportEvents.js';
import { canSend } from './supportRules.js';

const NO_MESSAGES = [];
const noConversation = () => Promise.resolve(NO_MESSAGES);

/**
 * Messages of one conversation (userId: the user opposite the operator; null: none). Opening the conversation marks
 * the messages of the other side as read.
 */
export function useSupportConversation(userId) {
    const load = useCallback(() => (userId == null ? noConversation() : getSupportMessages(userId)), [userId]);
    const { data, setData, loading, error, reload } = useResource(load, NO_MESSAGES);
    const [sending, setSending] = useState(false);
    const [sendError, setSendError] = useState(null);

    useEffect(() => {
        if (userId == null) return;
        markSupportRead(userId).then(announceSupportChange).catch(() => {});
    }, [userId, data]);

    /** Returns true when the message was sent. */
    const send = async (text) => {
        if (userId == null || !canSend(text)) return false;
        setSending(true);
        try {
            const saved = await writeSupportMessage(userId, text);
            setData((current) => [...(current ?? NO_MESSAGES), saved]);
            setSendError(null);
            announceSupportChange();
            return true;
        } catch (err) {
            setSendError(err.message);
            return false;
        } finally {
            setSending(false);
        }
    };

    return {
        messages: data ?? NO_MESSAGES,
        loading,
        error: sendError ?? error?.message ?? null,
        sending,
        send,
        reload,
    };
}
