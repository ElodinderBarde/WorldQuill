import { Link } from 'react-router-dom';
import { CONFIRMATION_STATE, useConfirmEmail } from '../usecase/useConfirmEmail.js';
import { LOGIN_PATH } from '../comproot/authPaths.js';
import './AuthHomePage.css';

/** Target of the link in the confirmation mail (route /confirm-email#token=...). */
export default function ConfirmEmailPage() {
    const { state, message } = useConfirmEmail();

    return (
        <div className="home-page">
            <main className="auth-scope auth-card">
                <h1>E-Mail-Adresse bestätigen</h1>
                {state === CONFIRMATION_STATE.SENDING && <p>Die Adresse wird bestätigt ...</p>}
                {state === CONFIRMATION_STATE.DONE && <p className="success">Deine E-Mail-Adresse ist bestätigt. Du kannst dich jetzt anmelden.</p>}
                {state === CONFIRMATION_STATE.FAILED && (
                    <>
                        <p className="error">{message}</p>
                        <p>Einen neuen Link forderst du im Login-Fenster an: Melde dich an, dann erscheint der Knopf "Bestätigungsmail erneut senden".</p>
                    </>
                )}
                <p><Link to={LOGIN_PATH}>Zum Login</Link></p>
            </main>
        </div>
    );
}
