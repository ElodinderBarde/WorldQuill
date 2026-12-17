import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginBox from './LoginBox.jsx';
import RegisterBox from './RegisterBox.jsx';
import StorageNotice from '@/slices/legal/ui/StorageNotice.jsx';
import LandingSections from '@/slices/landing/ui/LandingSections.jsx';
import { useLandingConfig } from '@/slices/landing/usecase/useLandingConfig.js';
import { DEFAULT_PATH_AFTER_LOGIN } from '../comproot/authPaths.js';
import { useAuth } from '../usecase/authContext.js';
import './AuthHomePage.css';

const DIALOG = { NONE: null, LOGIN: 'login', REGISTER: 'register' };

/** Landing page (route /login): login, registration, demo account, info part and contact form. */
export default function AuthHomePage() {
    const [dialog, setDialog] = useState(DIALOG.NONE);
    const [demoError, setDemoError] = useState(null);
    const { registrationOpen, loginDemo } = useAuth();
    const { demoAvailable, contactAvailable } = useLandingConfig();
    const navigate = useNavigate();
    const close = () => setDialog(DIALOG.NONE);

    const openDemo = async () => {
        setDemoError(null);
        try {
            await loginDemo();
            navigate(DEFAULT_PATH_AFTER_LOGIN, { replace: true });
        } catch (error) {
            setDemoError(error.message);
        }
    };

    return (
        <div className="home-page">
            <header className="auth-scope home-topbar">
                <span className="home-topbar__brand">RealmQuill</span>
                <nav className="home-topbar__actions" aria-label="Anmelden">
                    {demoAvailable && (
                        <button type="button" onClick={openDemo}>Demo ansehen (nur lesen)</button>
                    )}
                    {registrationOpen && (
                        <button type="button" onClick={() => setDialog(DIALOG.REGISTER)}>Registrieren</button>
                    )}
                    <button type="button" className="login-button" onClick={() => setDialog(DIALOG.LOGIN)}>Login</button>
                </nav>
            </header>
            {demoError && <p className="auth-scope error home-topbar__error" role="alert">{demoError}</p>}

            <main className="auth-scope home-intro">
                <h1>Willkommen bei RealmQuill</h1>
                <p>Das Werkzeug für Spielleiter: Welten, Karten, Orte, NPCs und Quests an einem Ort.</p>
            </main>
            <LandingSections contactAvailable={contactAvailable} />

            {dialog === DIALOG.LOGIN && <LoginBox onClose={close} />}
            {dialog === DIALOG.REGISTER && <RegisterBox onClose={close} />}
            <StorageNotice />
        </div>
    );
}
