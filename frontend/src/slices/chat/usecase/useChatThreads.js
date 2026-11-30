import { useCallback, useEffect, useMemo, useState } from 'react';
import { ROOM_CHAT_KEY, groupIntoChats, memberIdsOf, privateChatKey, unreadCount } from './chatThreads.js';

const NO_KEYS = [];
const NOTHING_SEEN = 0;

/**
 * Chat list of a room: the open chat, new private chats without message yet and the unread messages.
 * A message is unread when it came after the first load (historyId) and the chat was not open since.
 *
 * @param {{ messages: Array<object>, room: object|null, historyId: number|null }} chatRoom result of useChatRoom
 */
export function useChatThreads({ messages, room, historyId }) {
    const [openKey, setOpenKey] = useState(ROOM_CHAT_KEY);
    const [newKeys, setNewKeys] = useState(NO_KEYS);
    const [seenIds, setSeenIds] = useState({});
    const ownId = room?.participantId;

    const chats = useMemo(
        () => (room ? groupIntoChats(messages, room.participants, ownId, newKeys) : []),
        [messages, room, ownId, newKeys],
    );
    const openChat = chats.find((chat) => chat.key === openKey) ?? chats[0] ?? null;

    // The open chat is read up to its newest message.
    useEffect(() => {
        if (!openChat) return;
        setSeenIds((current) => (current[openChat.key] === openChat.lastId
            ? current
            : { ...current, [openChat.key]: openChat.lastId }));
    }, [openChat]);

    const unreadOf = useCallback(
        (chat) => (historyId === null
            ? 0
            : unreadCount(chat, Math.max(seenIds[chat.key] ?? NOTHING_SEEN, historyId), ownId)),
        [historyId, seenIds, ownId],
    );

    /** Opens the private chat with these members; it appears in the list before the first message. */
    const startPrivateChat = useCallback((memberIds) => {
        if (!memberIds.length) return;
        const key = privateChatKey(memberIds);
        setNewKeys((current) => (current.includes(key) ? current : [...current, key]));
        setOpenKey(key);
    }, []);

    return {
        chats,
        openChat,
        recipientIds: openChat ? memberIdsOf(openChat.key) : [],
        isRoomChat: !openChat || openChat.key === ROOM_CHAT_KEY,
        select: setOpenKey,
        startPrivateChat,
        unreadOf,
    };
}
