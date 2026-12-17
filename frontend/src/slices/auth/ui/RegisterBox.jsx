import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useRegisterForm } from '../usecase/useRegisterForm.js';
import './AuthModal.css';

function AvailabilityHint({ available, availableText, takenText }) {
    if (available === true) return <p className="success">✔ {availableText}</p>;
    if (available === false) return <p className="error">✖ {takenText}</p>;
    return null;
}

function RegistrationDone({ registration, email }) {
    if (!registration.emailConfirmationRequired) {
        return <p className="success">Dein Konto ist erstellt. Du kannst dich jetzt anmelden.</p>;
    }
    return (
        <>
            <p className="success">Dein Konto ist erstellt. Wir haben eine E-Mail an {email} gesendet.</p>
            <p>Öffne den Link in der E-Mail, um deine Adresse zu bestätigen. Danach kannst du dich anmelden.</p>
            <p className="hint">Keine Mail erhalten? Prüfe den Spam-Ordner. Beim Login kannst du die Mail erneut anfordern.</p>
        </>
    );
}

export default function RegisterBox({ onClose }) {
    const [registration, setRegistration] = useState(null);
    const form = useRegisterForm(setRegistration);

    if (registration) {
        return (
            <Modal contentClassName="modal-content auth-scope" onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
                <h2>Registrieren</h2>
                <RegistrationDone registration={registration} email={form.email} />
                <button type="button" onClick={onClose}>Schliessen</button>
            </Modal>
        );
    }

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
                <input type="password" autoComplete="new-password" value={form.password} onChange={(event) => form.setPassword(event.target.value)} required />
                <br />
                <br />
                <label>Passwort wiederholen</label>
                <br />
                <input type="password" autoComplete="new-password" value={form.passwordRepeat} onChange={(event) => form.setPasswordRepeat(event.target.value)} required />
                {form.passwordRepeatMismatch && <p className="error">✖ Die beiden Passwörter sind nicht gleich</p>}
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
