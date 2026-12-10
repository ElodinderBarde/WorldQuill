import { useState } from 'react';

/**
 * Form with one e-mail address that asks the backend for a mail (password reset, new confirmation link).
 * The backend answers the same for every address, so the form always shows the same text after sending.
 */
export function useMailRequest(sendRequest, initialEmail = '') {
    const [email, setEmail] = useState(initialEmail);
    const [sending, setSending] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        setSending(true);
        setError('');
        try {
            await sendRequest(email);
            setDone(true);
        } catch (err) {
            setError(err.message);
        }
        setSending(false);
    };

    return { email, setEmail, sending, done, error, submit };
}
