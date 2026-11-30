package ch.Elodin.RealmQuill.slices.auth.framework.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/** Wiring of the registration rule of the auth slice. */
@Configuration
@EnableConfigurationProperties(RegistrationProperties.class)
public class RegistrationConfig {
}
