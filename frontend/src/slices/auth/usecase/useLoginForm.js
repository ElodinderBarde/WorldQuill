import { useState } from 'react';
import { useAuth } from './authContext.js';

export function useLoginForm(onSuccess) {
    const { login } = useAuth();
    const [usernameOrEmail, setUsernameOrEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');

        try {
            await login(usernameOrEmail, password);
            onSuccess();
        } catch {
            setError('Login fehlgeschlagen! Bitte überprüfe deine Eingaben.');
        }

        setLoading(false);
    };

    return { usernameOrEmail, setUsernameOrEmail, password, setPassword, loading, error, submit };
}
