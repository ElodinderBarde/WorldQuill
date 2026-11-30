import { useState } from 'react';
import LoginBox from './LoginBox.jsx';
import RegisterBox from './RegisterBox.jsx';
import PrivacyLink from '@/slices/legal/ui/PrivacyLink.jsx';
import { useAuth } from '../usecase/authContext.js';
import './AuthHomePage.css';

const DIALOG = { NONE: null, LOGIN: 'login', REGISTER: 'register' };

/** Login page (route /login) with login and registration. */
export default function AuthHomePage() {
    const [dialog, setDialog] = useState(DIALOG.NONE);
    const { registrationOpen } = useAuth();
    const close = () => setDialog(DIALOG.NONE);

    return (
        <div className="home-page">
            <main>
                <h1>Willkommen</h1>
                <p>Bitte melde dich an.</p>

                <button type="button" className="login-button" onClick={() => setDialog(DIALOG.LOGIN)}>Zum Login</button>
                {registrationOpen && (
                    <button type="button" onClick={() => setDialog(DIALOG.REGISTER)}>Registrieren</button>
                )}

                {dialog === DIALOG.LOGIN && <LoginBox onClose={close} />}
                {dialog === DIALOG.REGISTER && <RegisterBox onClose={close} />}
                <PrivacyLink />
            </main>
        </div>
    );
}
