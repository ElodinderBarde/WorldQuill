package ch.Elodin.RealmQuill.slices.auth.usecase;

/** Rule for new accounts: a registration needs the code that the server operator hands out. */
public interface RegistrationAccess {

    /** False when the server has no code: then nobody can register. */
    boolean isOpen();

    boolean accepts(String registrationCode);
}
