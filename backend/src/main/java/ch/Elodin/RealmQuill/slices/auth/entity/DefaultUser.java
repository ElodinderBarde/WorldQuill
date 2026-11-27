package ch.Elodin.RealmQuill.slices.auth.entity;

/**
 * Seed user. While the login is off (app.security.enabled=false), every request acts as this user.
 * The password is never in the code: it comes from DEFAULT_USER_PASSWORD at the first start.
 */
public final class DefaultUser {

    public static final String USERNAME = "Elodin";
    public static final String EMAIL = "Elodin@local";

    private DefaultUser() {
    }
}
