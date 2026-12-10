package ch.Elodin.RealmQuill.slices.auth.usecase;

import java.time.Duration;

/** How long the links of the mails stay valid (configuration of the server). */
public interface AccountTokenValidity {

    Duration emailConfirmation();

    Duration passwordReset();
}
