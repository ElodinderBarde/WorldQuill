// Chats inside one room: the room chat (messages to all) and one private chat (PM) per group of members.
// The backend knows no chats: a message has a sender and recipients. The chat follows from both:
// members = sender + recipients, without the reader. Same members = same chat (1:1 and group PM).

export const ROOM_CHAT_KEY = 'room';
const KEY_SEPARATOR = ',';
const NO_IDS = [];

/** Key of a private chat: the sorted ids of the other members. */
export const privateChatKey = (memberIds) => [...memberIds].sort((a, b) => a - b).join(KEY_SEPARATOR);

/** Ids of the other members; empty for the room chat. These are also the recipients of a new message. */
export const memberIdsOf = (chatKey) => (chatKey === ROOM_CHAT_KEY
    ? NO_IDS
    : chatKey.split(KEY_SEPARATOR).map(Number));

/** Chat of a message from the view of the reader. Info messages (id 0) and messages to all: room chat. */
export function chatKeyOf(message, ownId) {
    if (!message.recipientIds?.length) return ROOM_CHAT_KEY;
    const members = new Set([message.senderId, ...message.recipientIds]);
    members.delete(ownId);
    return members.size ? privateChatKey(members) : ROOM_CHAT_KEY;
}

const nameOf = (participants, id) => {
    const participant = participants.find((candidate) => candidate.id === id);
    if (!participant) return 'Unbekannt';
    return participant.gameMaster ? `${participant.name} (SL)` : participant.name;
};

/** "Anna" or "Anna, Bo" for a private chat; "Raum" for the room chat. */
export const chatTitle = (chatKey, participants) => (chatKey === ROOM_CHAT_KEY
    ? 'Raum'
    : memberIdsOf(chatKey).map((id) => nameOf(participants, id)).join(', '));

/**
 * All chats of the room: the room chat first, then the private chats with the newest message first.
 * extraKeys: chats without message yet (a new PM), so that they appear in the list.
 *
 * @returns {Array<{ key: string, title: string, messages: Array<object>, lastId: number }>}
 */
export function groupIntoChats(messages, participants, ownId, extraKeys = NO_IDS) {
    const byKey = new Map([[ROOM_CHAT_KEY, []]]);
    extraKeys.forEach((key) => { if (!byKey.has(key)) byKey.set(key, []); });
    messages.forEach((message) => {
        const key = chatKeyOf(message, ownId);
        if (!byKey.has(key)) byKey.set(key, []);
        byKey.get(key).push(message);
    });
    const chats = [...byKey.entries()].map(([key, chatMessages]) => ({
        key,
        title: chatTitle(key, participants),
        messages: chatMessages,
        lastId: chatMessages.reduce((max, message) => Math.max(max, message.id || 0), 0),
    }));
    const [roomChat, ...privateChats] = chats;
    privateChats.sort((a, b) => b.lastId - a.lastId);
    return [roomChat, ...privateChats];
}

/** Messages of other members after the last seen message id of this chat. */
export const unreadCount = (chat, seenId, ownId) => chat.messages
    .filter((message) => message.id > seenId && message.senderId !== ownId).length;
