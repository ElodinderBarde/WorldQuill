package ch.Elodin.RealmQuill.slices.theme.framework.startup;

import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeSeeder;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Writes the standard themes at every start. The image download runs afterwards in an own thread: a slow or
 * unreachable image host must not delay the start. Until the download is done, the links apply.
 */
@Component
public class StandardThemeStartup implements ApplicationRunner {

    private static final Logger LOG = LoggerFactory.getLogger(StandardThemeStartup.class);
    private static final String DOWNLOAD_THREAD = "theme-image-download";

    private final StandardThemeSeeder seeder;

    public StandardThemeStartup(StandardThemeSeeder seeder) {
        this.seeder = seeder;
    }

    @Override
    public void run(ApplicationArguments args) {
        seeder.synchronize();
        Thread.ofVirtual().name(DOWNLOAD_THREAD).start(this::downloadBackgrounds);
    }

    private void downloadBackgrounds() {
        try {
            seeder.downloadMissingBackgrounds();
        } catch (RuntimeException e) {
            LOG.error("Download der Theme-Bilder abgebrochen; beim nächsten Start neuer Versuch", e);
        }
    }
}
