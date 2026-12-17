/** State of the second password field of the registration. */
export const PASSWORD_REPEAT = Object.freeze({
    /** Nothing to compare yet: one of the two fields is empty. */
    OPEN: 'open',
    MATCH: 'match',
    MISMATCH: 'mismatch',
});

/** Compares the password with its repetition; exact compare, spaces count. */
export function passwordRepeatState(password, repeat) {
    if (!password || !repeat) return PASSWORD_REPEAT.OPEN;
    return password === repeat ? PASSWORD_REPEAT.MATCH : PASSWORD_REPEAT.MISMATCH;
}
