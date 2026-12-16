package ch.Elodin.RealmQuill.slices.item.framework.config;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialRulesSource;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemCustomInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemPriceInteractor;
import ch.Elodin.RealmQuill.slices.item.usecase.UserItemCustomGateway;
import ch.Elodin.RealmQuill.slices.item.usecase.UserItemPriceGateway;
import ch.Elodin.RealmQuill.slices.item.usecase.official.OfficialItemCatalog;
import ch.Elodin.RealmQuill.slices.item.usecase.official.OfficialItemSeeder;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Wiring of the own prices, own names and notes, and of the official items (German SRD 5.2.1). */
@Configuration
public class ItemConfig {

    @Bean
    public ItemPriceInteractor itemPriceInteractor(ItemInteractor items, UserItemPriceGateway prices) {
        return new ItemPriceInteractor(items, prices);
    }

    @Bean
    public ItemCustomInteractor itemCustomInteractor(ItemInteractor items, UserItemCustomGateway customs,
                                                     CurrentUserGateway currentUser) {
        return new ItemCustomInteractor(items, customs, currentUser);
    }

    @Bean
    public OfficialItemSeeder officialItemSeeder(OfficialRulesSource source, OfficialCatalogSync sync,
                                                 ItemGateway items) {
        return new OfficialItemSeeder(source, sync, new OfficialItemCatalog(items));
    }
}
