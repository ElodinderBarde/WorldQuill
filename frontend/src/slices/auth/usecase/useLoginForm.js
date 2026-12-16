import { useState } from 'react';
import { useAuth } from './authContext.js';

// The backend answers 403 only when the password is right but the e-mail address is not confirmed yet.
const HTTP_FORBIDDEN = 403;
// After too many failed attempts the backend locks the name for a while; its message says how long.
const HTTP_TOO_MANY_REQUESTS = 429;

export function useLoginForm(onSuccess) {
    const { login } = useAuth();
    const [usernameOrEmail, setUsernameOrEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [confirmationPending, setConfirmationPending] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');
        setConfirmationPending(false);

        try {
            await login(usernameOrEmail, password);
            onSuccess();
        } catch (err) {
            const unconfirmed = err?.status === HTTP_FORBIDDEN;
            const locked = err?.status === HTTP_TOO_MANY_REQUESTS;
            setConfirmationPending(unconfirmed);
            setError(unconfirmed || locked ? err.message : 'Login fehlgeschlagen! Bitte überprüfe deine Eingaben.');
        }

        setLoading(false);
    };

    return {
        usernameOrEmail, setUsernameOrEmail, password, setPassword, loading, error, confirmationPending, submit,
    };
}
