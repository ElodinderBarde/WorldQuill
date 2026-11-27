package ch.Elodin.RealmQuill.slices.auth.entity;

/** Seed user of the development setup. Requests without login act as this user (temporary). */
public final class DefaultUser {

    public static final String USERNAME = "Elodin";
    public static final String EMAIL = "Elodin@local";
    public static final String INITIAL_PASSWORD = "123456789";

    private DefaultUser() {
    }
}
