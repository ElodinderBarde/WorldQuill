import { Link } from 'react-router-dom';
import { PRIVACY_PATH } from '../comproot/legalPaths.js';
import './Legal.css';

/**
 * Notice at the bottom of the login page: no cookies, only storage that the operation needs. A plain notice, not a
 * consent banner: nothing needs a consent, so there is nothing to accept or to close.
 */
export default function StorageNotice() {
    return (
        <footer className="storage-notice auth-scope">
            <span>
                RealmQuill verwendet keine Cookies, kein Tracking und keine Analyse-Dienste. Der Browser speichert nur, was der
                Betrieb braucht: die Anmeldung und Einstellungen wie das Theme (localStorage).
            </span>
            <Link to={PRIVACY_PATH}>Datenschutz</Link>
        </footer>
    );
}
