package ch.Elodin.RealmQuill.slices.auth.entity;

/** What a one-time link of a mail allows. A token of one purpose never works for the other. */
public enum AccountTokenPurpose {
    EMAIL_CONFIRMATION,
    PASSWORD_RESET
}
