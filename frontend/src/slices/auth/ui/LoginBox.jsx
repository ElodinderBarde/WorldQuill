import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useLoginForm } from '../usecase/useLoginForm.js';
import { useAuth } from '../usecase/authContext.js';
import { requestPasswordReset, resendConfirmation } from '../usecase/authService.js';
import { DEFAULT_PATH_AFTER_LOGIN } from '../comproot/authPaths.js';
import MailRequestForm from './MailRequestForm.jsx';
import './AuthModal.css';

const VIEW = { LOGIN: 'login', FORGOT_PASSWORD: 'forgotPassword' };
const EMAIL_MARKER = '@';

function ForgotPassword({ initialEmail, onBack }) {
    return (
        <>
            <h2>Passwort vergessen</h2>
            <MailRequestForm
                intro="Gib die E-Mail-Adresse deines Kontos ein. Du erhältst einen Link, mit dem du ein neues Passwort festlegst."
                submitLabel="Link senden"
                request={requestPasswordReset}
                initialEmail={initialEmail}
            />
            <button type="button" className="link-button" onClick={onBack}>Zurück zum Login</button>
        </>
    );
}

export default function LoginBox({ onClose }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { passwordResetAvailable } = useAuth();
    const [view, setView] = useState(VIEW.LOGIN);
    // ProtectedRoute stores the page the user wanted to open.
    const targetPath = location.state?.from?.pathname ?? DEFAULT_PATH_AFTER_LOGIN;
    const form = useLoginForm(() => {
        onClose();
        navigate(targetPath, { replace: true });
    });
    const typedEmail = form.usernameOrEmail.includes(EMAIL_MARKER) ? form.usernameOrEmail : '';

    return (
        <Modal contentClassName="modal-content auth-scope" onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
            {view === VIEW.FORGOT_PASSWORD
                ? <ForgotPassword initialEmail={typedEmail} onBack={() => setView(VIEW.LOGIN)} />
                : (
                    <>
                        <h2>Login</h2>
                        {form.error && <p className="error">{form.error}</p>}
                        {form.confirmationPending && (
                            <MailRequestForm
                                intro="Keine Mail erhalten? Wir senden dir einen neuen Bestätigungslink."
                                submitLabel="Bestätigungsmail erneut senden"
                                request={resendConfirmation}
                                initialEmail={typedEmail}
                            />
                        )}

                        <form onSubmit={form.submit}>
                            <div className="input-group">
                                <label>Username oder Email</label>
                                <input type="text" value={form.usernameOrEmail} onChange={(event) => form.setUsernameOrEmail(event.target.value)} required />
                            </div>
                            <div className="input-group">
                                <label>Password</label>
                                <input type="password" value={form.password} onChange={(event) => form.setPassword(event.target.value)} required />
                            </div>
                            <button type="submit" disabled={form.loading}>{form.loading ? 'Logging in...' : 'Login'}</button>
                        </form>
                        {passwordResetAvailable
                            ? <button type="button" className="link-button" onClick={() => setView(VIEW.FORGOT_PASSWORD)}>Passwort vergessen?</button>
                            // Without mail configuration on the server, only the administrator can set a new password.
                            : <p className="hint">Passwort vergessen? Zurücksetzen per E-Mail ist zurzeit nicht möglich. Wende dich an den Administrator.</p>}
                    </>
                )}
        </Modal>
    );
}
