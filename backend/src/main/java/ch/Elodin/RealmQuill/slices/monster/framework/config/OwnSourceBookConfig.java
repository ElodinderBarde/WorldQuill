package ch.Elodin.RealmQuill.slices.monster.framework.config;

import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.OwnSourceBookGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.OfficialRulesBook;
import ch.Elodin.RealmQuill.slices.monster.usecase.OwnSourceBookInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookFiles;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookPages;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookStorage;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** Wiring of the source books: own copies, shared books, cut pages. */
@Configuration
public class OwnSourceBookConfig {

    @Bean
    public OwnSourceBookInteractor ownSourceBookInteractor(OwnSourceBookGateway gateway, SourceBookFiles files,
                                                           SourceBookPages pages) {
        return new OwnSourceBookInteractor(gateway, files, pages, Clock.systemUTC());
    }

    @Bean
    public SourceBookInteractor sourceBookInteractor(OwnSourceBookInteractor ownBooks, SourceBookStorage sharedBooks,
                                                     SourceAccessInteractor sourceAccess, MonsterInteractor monsters,
                                                     SourceBookPages pages, OfficialRulesBook officialRules) {
        return new SourceBookInteractor(ownBooks, sharedBooks, sourceAccess, monsters, pages, officialRules);
    }
}
