// The chat page marks messages as read; the navigation shows the unread count. Both live in different parts of the
// page, so the chat tells the navigation with a window event instead of a shared state (same as supportEvents.js).

const READ_EVENT = 'realmquill:chat-read';

export const announceChatRead = () => window.dispatchEvent(new Event(READ_EVENT));

/** Returns the function that stops listening. */
export function onChatRead(listener) {
    window.addEventListener(READ_EVENT, listener);
    return () => window.removeEventListener(READ_EVENT, listener);
}
