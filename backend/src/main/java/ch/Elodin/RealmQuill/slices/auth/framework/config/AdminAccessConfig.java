package ch.Elodin.RealmQuill.slices.auth.framework.config;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AdminAccessConfig {

    @Bean
    public AdminAccess adminAccess(CurrentUserGateway currentUserGateway, AuthenticationMode authenticationMode) {
        return new AdminAccess(currentUserGateway, authenticationMode);
    }
}
