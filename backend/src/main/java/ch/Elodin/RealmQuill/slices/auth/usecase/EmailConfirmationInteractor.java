package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AccountTokenPurpose;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Confirmation of the e-mail address of a new account. Only a confirmed address gets password reset mails,
 * so nobody can take over an account with the address of another person.
 */
@Service
@Transactional
public class EmailConfirmationInteractor {

    private static final Logger LOG = LoggerFactory.getLogger(EmailConfirmationInteractor.class);
    private static final AccountTokenPurpose PURPOSE = AccountTokenPurpose.EMAIL_CONFIRMATION;

    private final AppUserGateway userGateway;
    private final AccountTokens tokens;
    private final AccountMail accountMail;
    private final AccountTokenValidity validity;
    private final AccountActivation accountActivation;

    public EmailConfirmationInteractor(AppUserGateway userGateway, AccountTokens tokens, AccountMail accountMail,
                                       AccountTokenValidity validity, AccountActivation accountActivation) {
        this.userGateway = userGateway;
        this.tokens = tokens;
        this.accountMail = accountMail;
        this.validity = validity;
        this.accountActivation = accountActivation;
    }

    /** Without mail configuration nobody could confirm, so then no account needs a confirmation. */
    public boolean isRequired() {
        return accountMail.isAvailable();
    }

    /** A failed mail only goes to the log: the account exists, and the user can request the mail again. */
    public void startFor(AppUser newUser) {
        if (!isRequired()) {
            return;
        }
        final String rawToken = tokens.issue(newUser, PURPOSE, validity.emailConfirmation());
        try {
            accountMail.sendEmailConfirmation(newUser, rawToken, validity.emailConfirmation());
        } catch (MailDeliveryException e) {
            LOG.warn("Bestaetigungsmail fuer Benutzer {} nicht gesendet: {}", newUser.getId(), e.getMessage());
        }
    }

    /** @throws IllegalArgumentException when the link is unknown or expired */
    public void confirm(String rawToken) {
        final Long userId = tokens.redeem(rawToken, PURPOSE);
        userGateway.modify(userId, user -> user.setEmailVerified(true));
        accountActivation.activated(userId);
    }

    /** Same answer for every address: the caller does not learn whether an account exists. */
    public void resend(String email) {
        userGateway.findByEmail(email)
                .filter(user -> !user.isEmailVerified())
                .filter(user -> !tokens.issuedRecently(user, PURPOSE))
                .ifPresent(this::startFor);
    }
}
