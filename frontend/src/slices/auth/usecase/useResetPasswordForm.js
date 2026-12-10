import { useState } from 'react';
import { newPasswordProblem } from './accountLink.js';
import { resetPassword } from './authService.js';
import { useLinkToken } from './useLinkToken.js';

export function useResetPasswordForm() {
    const token = useLinkToken();
    const [password, setPassword] = useState('');
    const [repetition, setRepetition] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const [done, setDone] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        const problem = newPasswordProblem(password, repetition);
        setError(problem);
        if (problem) return;

        setSending(true);
        try {
            await resetPassword(token, password);
            setDone(true);
        } catch (err) {
            setError(err.message);
        }
        setSending(false);
    };

    return { hasToken: Boolean(token), password, setPassword, repetition, setRepetition, error, sending, done, submit };
}
