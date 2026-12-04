package ch.Elodin.RealmQuill.slices.monster.framework.config;

import ch.Elodin.RealmQuill.slices.monster.usecase.OwnSourceBookGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.OwnSourceBookInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookFiles;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** Wiring of the own source books. */
@Configuration
public class OwnSourceBookConfig {

    @Bean
    public OwnSourceBookInteractor ownSourceBookInteractor(OwnSourceBookGateway gateway, SourceBookFiles files) {
        return new OwnSourceBookInteractor(gateway, files, Clock.systemUTC());
    }
}
