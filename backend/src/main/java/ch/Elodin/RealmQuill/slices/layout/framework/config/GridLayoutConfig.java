package ch.Elodin.RealmQuill.slices.layout.framework.config;

import ch.Elodin.RealmQuill.slices.layout.usecase.GridLayoutGateway;
import ch.Elodin.RealmQuill.slices.layout.usecase.GridLayoutInteractor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** Wiring of the layout slice. */
@Configuration
public class GridLayoutConfig {

    @Bean
    public GridLayoutInteractor gridLayoutInteractor(GridLayoutGateway gateway) {
        return new GridLayoutInteractor(gateway, Clock.systemUTC());
    }
}
