import { Link } from 'react-router-dom';
import { PRIVACY_PATH } from '../comproot/legalPaths.js';
import './Legal.css';

/** Link to the privacy policy; on every page that a visitor reaches without login. */
export default function PrivacyLink() {
    return (
        <p className="legal-link">
            <Link to={PRIVACY_PATH}>Datenschutz</Link>
        </p>
    );
}
