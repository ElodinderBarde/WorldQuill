package ch.Elodin.RealmQuill.slices.auth.entity;

/** Result of a login attempt. UNLOCKED: ADMIN lifted the lock of a name (counts like a success for the lock). */
public enum LoginOutcome {
    SUCCESS,
    WRONG_CREDENTIALS,
    EMAIL_NOT_CONFIRMED,
    LOCKED,
    UNLOCKED
}
