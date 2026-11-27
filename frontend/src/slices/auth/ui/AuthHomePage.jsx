import { useState } from 'react';
import LoginBox from './LoginBox.jsx';
import RegisterBox from './RegisterBox.jsx';
import './AuthHomePage.css';

const DIALOG = { NONE: null, LOGIN: 'login', REGISTER: 'register' };

/** Welcome page of the notes with login and registration. Not used by any route yet. */
export default function AuthHomePage() {
    const [dialog, setDialog] = useState(DIALOG.NONE);
    const close = () => setDialog(DIALOG.NONE);

    return (
        <div className="home-page">
            <main>
                <h1>Willkommen beim NotesHandler</h1>
                <p>Bitte logge dich ein, um deine Notizen zu bearbeiten</p>

                <button type="button" className="login-button" onClick={() => setDialog(DIALOG.LOGIN)}>Zum Login</button>
                <button type="button" onClick={() => setDialog(DIALOG.REGISTER)}>Registrieren</button>

                {dialog === DIALOG.LOGIN && <LoginBox onClose={close} />}
                {dialog === DIALOG.REGISTER && <RegisterBox onClose={close} />}
            </main>
        </div>
    );
}
