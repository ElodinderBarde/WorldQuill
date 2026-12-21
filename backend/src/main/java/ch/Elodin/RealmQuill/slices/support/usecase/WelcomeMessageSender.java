package ch.Elodin.RealmQuill.slices.support.usecase;

import ch.Elodin.RealmQuill.slices.auth.usecase.AccountActivationListener;
import ch.Elodin.RealmQuill.slices.support.entity.SupportMessage;

import java.time.Clock;

/**
 * Writes the welcome message into the support conversation of a new account, as a message of the operator.
 * Without author: no admin wrote it, and the conversation shows it as "Betreiber".
 */
public class WelcomeMessageSender implements AccountActivationListener {

    private final SupportGateway gateway;
    private final WelcomeMessageText welcomeText;
    private final Clock clock;

    public WelcomeMessageSender(SupportGateway gateway, WelcomeMessageText welcomeText, Clock clock) {
        this.gateway = gateway;
        this.welcomeText = welcomeText;
        this.clock = clock;
    }

    @Override
    public void accountActivated(long userId) {
        welcomeText.text().ifPresent(text -> gateway.save(welcomeMessage(userId, text)));
    }

    private SupportMessage welcomeMessage(long userId, String text) {
        final SupportMessage message = new SupportMessage();
        message.setUserId(userId);
        message.setFromAdmin(true);
        message.setText(SupportInteractor.validText(text));
        message.setCreatedAt(clock.instant());
        return message;
    }
}
