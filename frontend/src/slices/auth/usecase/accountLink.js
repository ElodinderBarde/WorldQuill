// Rules for the pages behind the links of the mails. Pure functions, tested with node --test.

// Same limit as the backend (RegisterRequestDTO, PasswordResetRequestDTO).
export const MIN_PASSWORD_LENGTH = 6;

/** Token from the fragment of the link (#token=...). The fragment never reaches a server log. */
export function tokenFromHash(hash) {
    const fragment = (hash ?? '').replace(/^#/, '');
    return new URLSearchParams(fragment).get('token') ?? '';
}

/** @returns {string} message for the user, empty when the new password is acceptable */
export function newPasswordProblem(password, repetition) {
    if (password.length < MIN_PASSWORD_LENGTH) {
        return `Das Passwort braucht mindestens ${MIN_PASSWORD_LENGTH} Zeichen.`;
    }
    if (password !== repetition) return 'Die beiden Passwörter sind nicht gleich.';
    return '';
}
