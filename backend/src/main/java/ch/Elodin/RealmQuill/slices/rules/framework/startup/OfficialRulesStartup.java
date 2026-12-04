package ch.Elodin.RealmQuill.slices.rules.framework.startup;

import ch.Elodin.RealmQuill.slices.rules.usecase.OfficialRulesSeeder;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** Brings the rule tables to the state of resources/srd at every start. Unchanged entries cost only one read. */
@Component
public class OfficialRulesStartup implements ApplicationRunner {

    private static final Logger LOG = LoggerFactory.getLogger(OfficialRulesStartup.class);

    private final OfficialRulesSeeder seeder;

    public OfficialRulesStartup(OfficialRulesSeeder seeder) {
        this.seeder = seeder;
    }

    @Override
    public void run(ApplicationArguments args) {
        seeder.synchronize().forEach((file, result) -> LOG.info("Offizielle Grundregeln {}: {} neu, {} geändert, {} entfernt",
                file, result.created(), result.updated(), result.retired()));
    }
}
