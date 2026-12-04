package ch.Elodin.RealmQuill.slices.catalog.framework.config;

import ch.Elodin.RealmQuill.slices.catalog.usecase.HiddenCatalogGateway;
import ch.Elodin.RealmQuill.slices.catalog.usecase.HiddenCatalogInteractor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Wiring of the hidden catalog entries. */
@Configuration
public class HiddenCatalogConfig {

    @Bean
    public HiddenCatalogInteractor hiddenCatalogInteractor(HiddenCatalogGateway gateway) {
        return new HiddenCatalogInteractor(gateway);
    }
}
