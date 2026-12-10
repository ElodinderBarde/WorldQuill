import { Link } from 'react-router-dom';
import { useResetPasswordForm } from '../usecase/useResetPasswordForm.js';
import { LOGIN_PATH } from '../comproot/authPaths.js';
import './AuthHomePage.css';
import './AuthModal.css';

/** Target of the link in the reset mail (route /reset-password#token=...). */
export default function ResetPasswordPage() {
    const form = useResetPasswordForm();

    return (
        <div className="home-page">
            <main className="auth-scope auth-card">
                <h1>Neues Passwort</h1>
                {!form.hasToken && <p className="error">Der Link ist unvollständig. Öffne ihn direkt aus der E-Mail.</p>}
                {form.done && <p className="success">Dein Passwort ist geändert. Du kannst dich jetzt anmelden.</p>}
                {form.hasToken && !form.done && (
                    <form onSubmit={form.submit}>
                        {form.error && <p className="error">{form.error}</p>}
                        <div className="input-group">
                            <label>Neues Passwort</label>
                            <input type="password" autoComplete="new-password" value={form.password} onChange={(event) => form.setPassword(event.target.value)} required />
                        </div>
                        <div className="input-group">
                            <label>Passwort wiederholen</label>
                            <input type="password" autoComplete="new-password" value={form.repetition} onChange={(event) => form.setRepetition(event.target.value)} required />
                        </div>
                        <button type="submit" disabled={form.sending}>{form.sending ? 'Speichern ...' : 'Passwort speichern'}</button>
                    </form>
                )}
                <p><Link to={LOGIN_PATH}>Zum Login</Link></p>
            </main>
        </div>
    );
}
