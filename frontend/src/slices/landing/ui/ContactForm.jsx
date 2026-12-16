import { useState } from 'react';
import { CONTACT_LIMITS, EMPTY_CONTACT, contactProblemOf } from '../adapter/landingContent.js';
import { sendContactRequest } from '../framework/api/landingGateway.js';

/** "Registrierungscode anfragen": the request goes as mail to the operator; the server stores nothing. */
export default function ContactForm() {
    const [form, setForm] = useState(EMPTY_CONTACT);
    const [problem, setProblem] = useState(null);
    const [sent, setSent] = useState(null);
    const [sending, setSending] = useState(false);
    const field = (name) => (event) => setForm({ ...form, [name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        const found = contactProblemOf(form);
        setProblem(found);
        if (found) return;
        setSending(true);
        try {
            const answer = await sendContactRequest(form);
            setSent(answer?.message ?? 'Danke! Deine Anfrage ist unterwegs.');
            setForm(EMPTY_CONTACT);
        } catch (error) {
            setProblem(error.message);
        } finally {
            setSending(false);
        }
    };

    if (sent) return <p className="success" role="status">{sent}</p>;

    return (
        <form className="landing-contact" onSubmit={submit} noValidate>
            <label htmlFor="landing-contact-name">Name</label>
            <input id="landing-contact-name" value={form.name} maxLength={CONTACT_LIMITS.name} autoComplete="name"
                   onChange={field('name')} />
            <label htmlFor="landing-contact-email">E-Mail-Adresse</label>
            <input id="landing-contact-email" type="email" value={form.email} maxLength={CONTACT_LIMITS.email}
                   autoComplete="email" onChange={field('email')} />
            <label htmlFor="landing-contact-message">Nachricht (freiwillig)</label>
            <textarea id="landing-contact-message" rows={4} value={form.message} maxLength={CONTACT_LIMITS.message}
                      placeholder="Zum Beispiel: Ich leite eine Runde mit vier Spielern." onChange={field('message')} />
            {/* Hidden field: only bots fill it (the backend then sends nothing). */}
            <input className="landing-contact__trap" tabIndex={-1} autoComplete="off" aria-hidden="true"
                   value={form.website} onChange={field('website')} />
            {problem && <p className="error" role="alert">{problem}</p>}
            <p className="hint">Deine Angaben gehen nur als Mail an den Betreiber. Der Server speichert sie nicht.</p>
            <button type="submit" disabled={sending}>{sending ? 'Sende …' : 'Registrierungscode anfragen'}</button>
        </form>
    );
}
