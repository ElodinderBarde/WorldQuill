package ch.Elodin.RealmQuill.slices.auth.usecase;

/**
 * Reacts when an account can be used: the user confirmed the e-mail address, or the account needs no confirmation.
 * Other slices implement it, so auth does not depend on them.
 */
public interface AccountActivationListener {

    void accountActivated(long userId);
}
