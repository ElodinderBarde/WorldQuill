import { useEffect, useState } from 'react';
import { checkEmailAvailable, checkUsernameAvailable, registerUser } from './authService.js';

const AVAILABILITY_CHECK_DELAY_MS = 400;

/** Checks the value after the user stops typing. Result: true, false or null (unknown). */
function useAvailability(value, check) {
    const [available, setAvailable] = useState(null);

    useEffect(() => {
        const timer = setTimeout(async () => {
            const result = await check(value);
            setAvailable(result?.available ?? null);
        }, AVAILABILITY_CHECK_DELAY_MS);

        return () => clearTimeout(timer);
    }, [value, check]);

    return available;
}

/** @param onSuccess receives the answer of the backend ({ username, emailConfirmationRequired }) */
export function useRegisterForm(onSuccess) {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [registrationCode, setRegistrationCode] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const usernameAvailable = useAvailability(username, checkUsernameAvailable);
    const emailAvailable = useAvailability(email, checkEmailAvailable);

    const submit = async (event) => {
        event.preventDefault();
        try {
            onSuccess(await registerUser(username, email, password, registrationCode));
        } catch (err) {
            setErrorMessage(err.message || 'Registrierung fehlgeschlagen.');
        }
    };

    const canSubmit = usernameAvailable !== false && emailAvailable !== false
        && username && email && password && registrationCode;

    return {
        username, setUsername,
        email, setEmail,
        password, setPassword,
        registrationCode, setRegistrationCode,
        usernameAvailable,
        emailAvailable,
        errorMessage,
        canSubmit: Boolean(canSubmit),
        submit,
    };
}
