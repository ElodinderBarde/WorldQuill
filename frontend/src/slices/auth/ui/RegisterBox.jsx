import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useRegisterForm } from '../usecase/useRegisterForm.js';
import './AuthModal.css';

function AvailabilityHint({ available, availableText, takenText }) {
    if (available === true) return <p className="success">✔ {availableText}</p>;
    if (available === false) return <p className="error">✖ {takenText}</p>;
    return null;
}

export default function RegisterBox({ onClose }) {
    const form = useRegisterForm(onClose);

    return (
        <Modal contentClassName="modal-content auth-scope" onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
            <h2>Registrieren</h2>
            {form.errorMessage && <p className="error">{form.errorMessage}</p>}

            <form onSubmit={form.submit}>
                <label>Username</label>
                <br />
                <input value={form.username} onChange={(event) => form.setUsername(event.target.value)} required />
                <AvailabilityHint available={form.usernameAvailable} availableText="Username ist verfügbar" takenText="Username ist bereits vergeben" />
                <br />
                <br />
                <label>Email</label>
                <br />
                <input type="email" value={form.email} onChange={(event) => form.setEmail(event.target.value)} required />
                <AvailabilityHint available={form.emailAvailable} availableText="Email ist verfügbar" takenText="Email ist bereits registriert" />
                <br />
                <br />
                <label>Password</label>
                <br />
                <input type="password" value={form.password} onChange={(event) => form.setPassword(event.target.value)} required />
                <br />
                <br />
                <label>Registrierungscode</label>
                <br />
                <input
                    type="password"
                    autoComplete="off"
                    value={form.registrationCode}
                    onChange={(event) => form.setRegistrationCode(event.target.value)}
                    required
                />
                <p className="hint">Den Code erhältst du vom Spielleiter.</p>
                <button type="submit" disabled={!form.canSubmit}>Registrieren</button>
            </form>
        </Modal>
    );
}
