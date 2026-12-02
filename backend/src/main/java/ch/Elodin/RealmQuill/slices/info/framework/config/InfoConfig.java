package ch.Elodin.RealmQuill.slices.info.framework.config;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.info.usecase.InfoGateway;
import ch.Elodin.RealmQuill.slices.info.usecase.InfoInteractor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** Wiring of the info slice. */
@Configuration
public class InfoConfig {

    @Bean
    public InfoInteractor infoInteractor(InfoGateway gateway, CurrentUserGateway currentUser,
                                         AuthenticationMode authenticationMode) {
        return new InfoInteractor(gateway, currentUser, authenticationMode, Clock.systemUTC());
    }
}
