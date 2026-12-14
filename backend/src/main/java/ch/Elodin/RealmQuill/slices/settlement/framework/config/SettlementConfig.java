package ch.Elodin.RealmQuill.slices.settlement.framework.config;

import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.settlement.adapter.persistence.JdbcDayRoutineRuleGateway;
import ch.Elodin.RealmQuill.slices.settlement.adapter.persistence.JdbcSettlementPlaceDirectory;
import ch.Elodin.RealmQuill.slices.settlement.entity.DefaultDayRoutines;
import ch.Elodin.RealmQuill.slices.settlement.usecase.DayRoutineRuleInteractor;
import ch.Elodin.RealmQuill.slices.settlement.adapter.persistence.JdbcShopNameDirectory;
import ch.Elodin.RealmQuill.slices.settlement.usecase.PatternShopNameGenerator;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementPlaceDirectory;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementRuleGateway;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementRuleInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopNameDirectory;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopNameGenerator;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeAdminGateway;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeAdminInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeCatalog;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.Clock;

/** Wiring of the settlement slice. */
@Configuration
public class SettlementConfig {

    @Bean
    public SettlementPlaceDirectory settlementPlaceDirectory(JdbcTemplate jdbc, MapOwnerProvider owner) {
        return new JdbcSettlementPlaceDirectory(jdbc, owner);
    }

    @Bean
    public ShopNameDirectory shopNameDirectory(JdbcTemplate jdbc, MapOwnerProvider owner) {
        return new JdbcShopNameDirectory(jdbc, owner);
    }

    @Bean
    public ShopNameGenerator shopNameGenerator() {
        return new PatternShopNameGenerator();
    }

    @Bean
    public SettlementRuleInteractor settlementRuleInteractor(SettlementRuleGateway gateway, MapOwnerProvider ownerProvider,
                                                             MapPlaceDirectory worldDirectory,
                                                             SettlementPlaceDirectory placeDirectory,
                                                             ShopTypeCatalog catalog, ShopNameDirectory nameDirectory,
                                                             ShopNameGenerator nameGenerator, Clock clock) {
        return new SettlementRuleInteractor(gateway, ownerProvider, worldDirectory, placeDirectory, catalog,
                nameDirectory, nameGenerator, clock);
    }

    @Bean
    public ShopTypeAdminInteractor shopTypeAdminInteractor(ShopTypeAdminGateway gateway, AdminAccess adminAccess) {
        return new ShopTypeAdminInteractor(gateway, adminAccess);
    }

    /** List "Tagesablauf" of the settlement rules; publishing a map reads it for the day routine of its NPCs. */
    @Bean
    public DayRoutineRuleInteractor dayRoutineRuleInteractor(JdbcTemplate jdbc, MapOwnerProvider ownerProvider, ShopTypeCatalog catalog) {
        return new DayRoutineRuleInteractor(new JdbcDayRoutineRuleGateway(jdbc), ownerProvider, catalog, new DefaultDayRoutines());
    }
}
