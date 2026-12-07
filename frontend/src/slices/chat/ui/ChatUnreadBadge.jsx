import { useChatUnread } from '../usecase/useChatUnread.js';
import './Chat.css';

/** Count of unread chat messages after the navigation link "Chat"; nothing while all is read. */
export default function ChatUnreadBadge() {
    const unread = useChatUnread();
    if (!unread) return null;
    const label = `${unread} ungelesene Chat-Nachricht${unread === 1 ? '' : 'en'}`;
    return <span className="chat-nav-unread" title={label} aria-label={label}>{unread}</span>;
}
