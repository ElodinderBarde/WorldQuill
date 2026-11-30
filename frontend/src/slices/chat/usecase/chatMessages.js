// Pure functions of the chat: merge of loaded and pushed messages, recipients, display texts.
// The grouping into room chat and private chats is in chatThreads.js.

/** Adds new messages (by id, no doubles); info messages (id 0) are kept in their order. */
export function mergeMessages(current, incoming) {
    const known = new Set(current.filter((message) => message.id).map((message) => message.id));
    const added = incoming.filter((message) => !message.id || !known.has(message.id));
    return [...current, ...added];
}

export const lastMessageId = (messages) => messages.reduce((max, message) => Math.max(max, message.id || 0), 0);

/** Toggles a participant in the recipients; an empty list means "an alle". */
export const toggleRecipient = (recipientIds, participantId) => (recipientIds.includes(participantId)
    ? recipientIds.filter((id) => id !== participantId)
    : [...recipientIds, participantId]);

export const formatTime = (instant) => new Date(instant).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
