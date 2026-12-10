package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AccountTokenPurpose;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Password reset with a one-time link by mail. */
@Service
@Transactional
public class PasswordResetInteractor {

    private static final Logger LOG = LoggerFactory.getLogger(PasswordResetInteractor.class);
    private static final AccountTokenPurpose PURPOSE = AccountTokenPurpose.PASSWORD_RESET;

    private final AppUserGateway userGateway;
    private final AccountTokens tokens;
    private final AccountMail accountMail;
    private final AccountTokenValidity validity;
    private final PasswordEncoder passwordEncoder;

    public PasswordResetInteractor(AppUserGateway userGateway, AccountTokens tokens, AccountMail accountMail,
                                   AccountTokenValidity validity, PasswordEncoder passwordEncoder) {
        this.userGateway = userGateway;
        this.tokens = tokens;
        this.accountMail = accountMail;
        this.validity = validity;
        this.passwordEncoder = passwordEncoder;
    }

    public boolean isAvailable() {
        return accountMail.isAvailable();
    }

    /**
     * Same answer for every address: the caller does not learn whether an account exists.
     * Only a confirmed address gets the mail.
     */
    public void request(String email) {
        if (!isAvailable()) {
            return;
        }
        userGateway.findByEmail(email)
                .filter(AppUser::isEmailVerified)
                .filter(user -> !tokens.issuedRecently(user, PURPOSE))
                .ifPresent(this::sendLink);
    }

    /** @throws IllegalArgumentException when the link is unknown or expired */
    public void confirm(String rawToken, String newPassword) {
        final Long userId = tokens.redeem(rawToken, PURPOSE);
        userGateway.modify(userId, user -> user.setPassword(passwordEncoder.encode(newPassword)));
        LOG.info("Passwort von Benutzer {} ueber den Mail-Link zurueckgesetzt", userId);
    }

    private void sendLink(AppUser user) {
        final String rawToken = tokens.issue(user, PURPOSE, validity.passwordReset());
        try {
            accountMail.sendPasswordReset(user, rawToken, validity.passwordReset());
        } catch (MailDeliveryException e) {
            LOG.warn("Mail zum Passwort-Reset fuer Benutzer {} nicht gesendet: {}", user.getId(), e.getMessage());
        }
    }
}
