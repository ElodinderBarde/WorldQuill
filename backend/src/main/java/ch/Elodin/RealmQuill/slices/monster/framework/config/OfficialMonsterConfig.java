package ch.Elodin.RealmQuill.slices.monster.framework.config;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialRulesSource;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterActionGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterStatBlockInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterStatBlockGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.official.CreatureKeyword;
import ch.Elodin.RealmQuill.slices.monster.usecase.official.OfficialMonsterCatalog;
import ch.Elodin.RealmQuill.slices.monster.usecase.official.OfficialMonsterSeeder;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Wiring of the official monsters (German SRD 5.2.1). */
@Configuration
public class OfficialMonsterConfig {

    @Bean
    public MonsterStatBlockInteractor monsterStatBlockInteractor(MonsterInteractor monsters,
                                                                 MonsterStatBlockGateway statBlocks,
                                                                 MonsterActionGateway actions) {
        return new MonsterStatBlockInteractor(monsters, statBlocks, actions);
    }

    @Bean
    public OfficialMonsterSeeder officialMonsterSeeder(OfficialRulesSource source, OfficialCatalogSync sync,
                                                       MonsterGateway monsters, MonsterStatBlockGateway statBlocks,
                                                       MonsterActionGateway actions) {
        return new OfficialMonsterSeeder(source, sync,
                new OfficialMonsterCatalog(monsters, statBlocks, actions, new CreatureKeyword()));
    }
}
