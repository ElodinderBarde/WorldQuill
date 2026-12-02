package ch.Elodin.RealmQuill.slices.sourceaccess.framework.config;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.sourceaccess.framework.file.JsonSourceGrantFile;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceGrantGateway;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.nio.file.Path;

/** Wiring of the access rules for the content of the source books. */
@Configuration
@EnableConfigurationProperties(SourceAccessProperties.class)
public class SourceAccessConfig {

    @Bean
    public SourceGrantGateway sourceGrantGateway(SourceAccessProperties properties, ObjectMapper objectMapper) {
        return new JsonSourceGrantFile(Path.of(properties.file()), objectMapper);
    }

    @Bean
    public SourceAccessInteractor sourceAccessInteractor(CurrentUserGateway currentUserGateway,
                                                         AuthenticationMode authenticationMode,
                                                         SourceGrantGateway grantGateway) {
        return new SourceAccessInteractor(currentUserGateway, authenticationMode, grantGateway);
    }
}
