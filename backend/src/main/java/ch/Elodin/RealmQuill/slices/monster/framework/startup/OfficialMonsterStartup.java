package ch.Elodin.RealmQuill.slices.monster.framework.startup;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync.SyncResult;
import ch.Elodin.RealmQuill.slices.monster.usecase.official.OfficialMonsterSeeder;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** Brings the official monsters to the state of resources/srd/monsters.json at every start. */
@Component
public class OfficialMonsterStartup implements ApplicationRunner {

    private static final Logger LOG = LoggerFactory.getLogger(OfficialMonsterStartup.class);

    private final OfficialMonsterSeeder seeder;

    public OfficialMonsterStartup(OfficialMonsterSeeder seeder) {
        this.seeder = seeder;
    }

    @Override
    public void run(ApplicationArguments args) {
        final SyncResult result = seeder.synchronize();
        LOG.info("Offizielle Monster: {} neu, {} geändert", result.created(), result.updated());
        if (result.retired() > 0) {
            LOG.warn("Offizielle Monster: {} Zeilen fehlen in monsters.json und bleiben bestehen", result.retired());
        }
    }
}
