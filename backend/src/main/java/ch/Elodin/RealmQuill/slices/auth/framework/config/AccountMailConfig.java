package ch.Elodin.RealmQuill.slices.auth.framework.config;

import ch.Elodin.RealmQuill.slices.auth.framework.mail.AccountMailProperties;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/** Wiring of the account mails (e-mail confirmation, password reset) of the auth slice. */
@Configuration
@EnableConfigurationProperties(AccountMailProperties.class)
public class AccountMailConfig {
}
