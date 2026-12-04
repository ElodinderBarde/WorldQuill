import { useLocation, useNavigate } from 'react-router-dom';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useLoginForm } from '../usecase/useLoginForm.js';
import { DEFAULT_PATH_AFTER_LOGIN } from '../comproot/authPaths.js';
import './AuthModal.css';

export default function LoginBox({ onClose }) {
    const navigate = useNavigate();
    const location = useLocation();
    // ProtectedRoute stores the page the user wanted to open.
    const targetPath = location.state?.from?.pathname ?? DEFAULT_PATH_AFTER_LOGIN;
    const form = useLoginForm(() => {
        onClose();
        navigate(targetPath, { replace: true });
    });

    return (
        <Modal contentClassName="modal-content auth-scope" onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
            <h2>Login</h2>
            {form.error && <p className="error">{form.error}</p>}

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
            {/* Until the server can send e-mails, only the administrator can set a new password. */}
            <p className="hint">Passwort vergessen? Zurücksetzen per E-Mail ist zurzeit nicht möglich. Wende dich an den Administrator.</p>
        </Modal>
    );
}
