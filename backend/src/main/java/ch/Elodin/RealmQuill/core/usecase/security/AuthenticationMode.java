package ch.Elodin.RealmQuill.core.usecase.security;

/** Tells the use cases whether requests must carry a logged-in user. */
public interface AuthenticationMode {

    boolean isEnforced();
}
