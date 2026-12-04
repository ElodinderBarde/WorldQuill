package ch.Elodin.RealmQuill.slices.monster.usecase.official;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync.SyncResult;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialRulesSource;

import org.springframework.transaction.annotation.Transactional;

/** Brings the official monsters (monster, monster_stat_block, monster_action) to the state of monsters.json. */
public class OfficialMonsterSeeder {

    static final String MONSTERS = "monsters.json";

    private final OfficialRulesSource source;
    private final OfficialCatalogSync sync;
    private final OfficialMonsterCatalog catalog;

    public OfficialMonsterSeeder(OfficialRulesSource source, OfficialCatalogSync sync, OfficialMonsterCatalog catalog) {
        this.source = source;
        this.sync = sync;
        this.catalog = catalog;
    }

    @Transactional
    public SyncResult synchronize() {
        return sync.synchronize(source.load(MONSTERS, MonsterDefinition.class), catalog);
    }
}
