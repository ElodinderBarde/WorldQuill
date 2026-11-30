import { useCallback, useEffect, useRef, useState } from 'react';
import {
    chatStreamUrl, getChatMe, getChatMessages, sendChatImage, sendChatText,
} from '../framework/api/chatGateway.js';
import { lastMessageId, mergeMessages } from './chatMessages.js';

const RECONNECT_DELAY_MS = 3000;
const NONE = [];

/**
 * Chat room with the token of a participant: loads the room and the messages, keeps a push connection
 * (Server-Sent Events) and loads missed messages after a reconnect. onDenied: the token is no longer valid.
 */
export function useChatRoom(token, onDenied) {
    const [room, setRoom] = useState(null);
    const [messages, setMessages] = useState(NONE);
    const [connected, setConnected] = useState(false);
    const [message, setMessage] = useState('');
    // Newest message id after the first load: later messages count as new (unread) in the chat list.
    const [historyId, setHistoryId] = useState(null);
    const messagesRef = useRef(NONE);
    messagesRef.current = messages;

    const loadMissed = useCallback(async () => {
        const loaded = await getChatMessages(token, lastMessageId(messagesRef.current));
        setMessages((current) => mergeMessages(current, loaded));
        setHistoryId((current) => current ?? lastMessageId([...messagesRef.current, ...loaded]));
    }, [token]);

    useEffect(() => {
        if (!token) return undefined;
        let active = true;
        let source = null;
        let retry = null;

        const refreshRoom = () => getChatMe(token).then((me) => { if (active) setRoom(me); });
        const connect = () => {
            source = new EventSource(chatStreamUrl(token));
            source.addEventListener('ready', () => { setConnected(true); loadMissed().catch(() => {}); });
            source.addEventListener('message', (event) => {
                const incoming = JSON.parse(event.data);
                setMessages((current) => mergeMessages(current, [incoming]));
                // A join message: the list of participants changed.
                if (!incoming.id) refreshRoom().catch(() => {});
            });
            source.onerror = () => {
                setConnected(false);
                source.close();
                if (active) retry = setTimeout(connect, RECONNECT_DELAY_MS);
            };
        };

        refreshRoom()
            .then(() => { if (active) connect(); })
            .catch((err) => { if (err?.status === 403) onDenied?.(); else setMessage(err?.message ?? 'Keine Verbindung.'); });
        return () => {
            active = false;
            clearTimeout(retry);
            source?.close();
        };
    }, [token, loadMissed, onDenied]);

    const run = useCallback(async (action) => {
        setMessage('');
        try {
            const sent = await action();
            setMessages((current) => mergeMessages(current, [sent]));
            return true;
        } catch (err) {
            setMessage(err?.message ?? 'Senden fehlgeschlagen.');
            return false;
        }
    }, []);

    return {
        room,
        messages,
        historyId,
        connected,
        message,
        sendText: (text, recipientIds) => run(() => sendChatText(token, text, recipientIds)),
        sendImage: (file, caption, recipientIds) => run(() => sendChatImage(token, file, caption, recipientIds)),
    };
}
