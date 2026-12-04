// The panel reads and writes; the navigation button shows the unread messages. Both live in different parts of the
// page, so the panel tells the button with a window event instead of a shared state.

const CHANGED_EVENT = 'realmquill:support-changed';

export const announceSupportChange = () => window.dispatchEvent(new Event(CHANGED_EVENT));

/** Returns the function that stops listening. */
export function onSupportChange(listener) {
    window.addEventListener(CHANGED_EVENT, listener);
    return () => window.removeEventListener(CHANGED_EVENT, listener);
}
