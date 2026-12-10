package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import java.time.Duration;

/** Sends the mails of the account. The adapter builds the link from the raw token. */
public interface AccountMail {

    /** False when the server has no mail configuration: then no account needs a confirmation. */
    boolean isAvailable();

    /** @throws MailDeliveryException when the mail server refuses the mail or cannot be reached */
    void sendEmailConfirmation(AppUser user, String rawToken, Duration validity);

    /** @throws MailDeliveryException when the mail server refuses the mail or cannot be reached */
    void sendPasswordReset(AppUser user, String rawToken, Duration validity);
}
