package ch.Elodin.RealmQuill.slices.support.framework.config;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.support.usecase.SupportGateway;
import ch.Elodin.RealmQuill.slices.support.usecase.SupportInteractor;
import ch.Elodin.RealmQuill.slices.support.usecase.WelcomeMessageSender;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** Wiring of the support slice. */
@Configuration
public class SupportConfig {

    @Bean
    public SupportInteractor supportInteractor(SupportGateway gateway, AppUserGateway userGateway,
                                               CurrentUserGateway currentUser, AuthenticationMode authenticationMode) {
        return new SupportInteractor(gateway, userGateway, currentUser, authenticationMode, Clock.systemUTC());
    }

    /** Welcome message to every new account, after the confirmation of the e-mail address. */
    @Bean
    public WelcomeMessageSender welcomeMessageSender(SupportGateway gateway) {
        return new WelcomeMessageSender(gateway, new ResourceWelcomeMessageText(), Clock.systemUTC());
    }
}
