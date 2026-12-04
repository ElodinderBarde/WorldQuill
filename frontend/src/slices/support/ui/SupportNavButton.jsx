import { Link } from 'react-router-dom';
import { useSupportStatus } from '../usecase/useSupportStatus.js';
import { SUPPORT_ROUTE } from '../usecase/supportRules.js';
import './Support.css';

/** Navigation: "✉ n" while there are unread support messages; leads to the support panel on the chat page. */
export default function SupportNavButton() {
    const { unread } = useSupportStatus();
    if (!unread) return null;
    const label = `${unread} ungelesene Support-Nachricht${unread === 1 ? '' : 'en'}`;
    return (
        <Link to={SUPPORT_ROUTE} className="support-nav" title={label} aria-label={label}>
            ✉ {unread}
        </Link>
    );
}
