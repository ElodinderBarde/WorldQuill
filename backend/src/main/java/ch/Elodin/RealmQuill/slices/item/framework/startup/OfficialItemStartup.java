package ch.Elodin.RealmQuill.slices.item.framework.startup;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync.SyncResult;
import ch.Elodin.RealmQuill.slices.item.usecase.official.OfficialItemSeeder;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** Brings the official items to the state of resources/srd/items.json at every start. */
@Component
public class OfficialItemStartup implements ApplicationRunner {

    private static final Logger LOG = LoggerFactory.getLogger(OfficialItemStartup.class);

    private final OfficialItemSeeder seeder;

    public OfficialItemStartup(OfficialItemSeeder seeder) {
        this.seeder = seeder;
    }

    @Override
    public void run(ApplicationArguments args) {
        final SyncResult result = seeder.synchronize();
        LOG.info("Offizielle Items: {} neu, {} geändert", result.created(), result.updated());
        if (result.retired() > 0) {
            LOG.warn("Offizielle Items: {} Zeilen fehlen in items.json und bleiben bestehen", result.retired());
        }
    }
}
