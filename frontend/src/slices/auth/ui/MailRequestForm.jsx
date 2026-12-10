import { useMailRequest } from '../usecase/useMailRequest.js';

const DONE_TEXT = 'Wenn ein passendes Konto existiert, ist eine E-Mail unterwegs. '
    + 'Prüfe auch den Spam-Ordner. Ein neuer Versuch ist nach zwei Minuten möglich.';

/** One address field and a button; used for "Passwort vergessen" and for a new confirmation link. */
export default function MailRequestForm({ intro, submitLabel, request, initialEmail }) {
    const form = useMailRequest(request, initialEmail);

    if (form.done) return <p className="success">{DONE_TEXT}</p>;

    return (
        <form onSubmit={form.submit}>
            <p className="hint">{intro}</p>
            {form.error && <p className="error">{form.error}</p>}
            <div className="input-group">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(event) => form.setEmail(event.target.value)} required />
            </div>
            <button type="submit" disabled={form.sending}>{form.sending ? 'Senden ...' : submitLabel}</button>
        </form>
    );
}
