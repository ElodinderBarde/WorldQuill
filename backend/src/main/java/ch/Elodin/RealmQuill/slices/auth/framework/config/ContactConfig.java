package ch.Elodin.RealmQuill.slices.auth.framework.config;

import ch.Elodin.RealmQuill.slices.auth.usecase.ContactInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.OperatorMail;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** Wiring of the contact form of the landing page. */
@Configuration
public class ContactConfig {

    @Bean
    public ContactInteractor contactInteractor(OperatorMail mail, Clock clock) {
        return new ContactInteractor(mail, clock);
    }
}
