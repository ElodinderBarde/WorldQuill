package ch.Elodin.RealmQuill.slices.support.usecase;

import java.util.Optional;

/** Text of the welcome message to a new account. Empty: no welcome message. */
public interface WelcomeMessageText {

    Optional<String> text();
}
