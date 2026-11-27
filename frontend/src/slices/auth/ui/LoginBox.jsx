import { useNavigate } from 'react-router-dom';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useLoginForm } from '../usecase/useLoginForm.js';
import './AuthModal.css';

const AFTER_LOGIN_PATH = '/notes';

export default function LoginBox({ onClose }) {
    const navigate = useNavigate();
    const form = useLoginForm(() => {
        onClose();
        navigate(AFTER_LOGIN_PATH);
    });

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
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
        </Modal>
    );
}
