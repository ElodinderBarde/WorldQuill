package ch.Elodin.RealmQuill.slices.guide.framework.config;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.guide.usecase.GuideHiddenGateway;
import ch.Elodin.RealmQuill.slices.guide.usecase.GuideInteractor;
import ch.Elodin.RealmQuill.slices.guide.usecase.GuidePageGateway;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** Wiring of the guide; an empty guide gets the pages of the application at the start. */
@Configuration
public class GuideConfig {

    private static final Logger LOG = LoggerFactory.getLogger(GuideConfig.class);

    @Bean
    public GuideInteractor guideInteractor(GuidePageGateway pages, GuideHiddenGateway hidden, CurrentUserGateway currentUser,
                                           AuthenticationMode authenticationMode, Clock clock) {
        return new GuideInteractor(pages, hidden, new ResourceGuideTemplate(), currentUser, authenticationMode, clock);
    }

    @Bean
    public ApplicationRunner guideStartup(GuideInteractor guide) {
        return arguments -> {
            final GuideInteractor.TemplateSync sync = guide.syncTemplate();
            if (sync.created() > 0 || sync.updated() > 0 || sync.removed() > 0) {
                LOG.info("Guide: {} Seiten aus der Vorlage angelegt, {} aktualisiert, {} entfernt",
                        sync.created(), sync.updated(), sync.removed());
            }
        };
    }
}
