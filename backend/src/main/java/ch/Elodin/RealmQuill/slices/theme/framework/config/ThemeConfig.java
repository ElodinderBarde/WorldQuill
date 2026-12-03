package ch.Elodin.RealmQuill.slices.theme.framework.config;

import ch.Elodin.RealmQuill.core.framework.image.DatabaseImageStorage;
import ch.Elodin.RealmQuill.slices.theme.adapter.http.DisabledImageDownloader;
import ch.Elodin.RealmQuill.slices.theme.adapter.http.HttpImageDownloader;
import ch.Elodin.RealmQuill.slices.theme.usecase.ThemeValuesCodec;
import ch.Elodin.RealmQuill.slices.theme.usecase.UserThemeGateway;
import ch.Elodin.RealmQuill.slices.theme.usecase.UserThemeInteractor;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.ImageDownloader;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeGateway;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeInteractor;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeSeeder;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeSource;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.unit.DataSize;

import java.time.Clock;
import java.time.Duration;

/**
 * Wiring of the theme slice. The standard themes get the {@link DatabaseImageStorage} on purpose: their images
 * must come with every deploy. All other slices keep the primary storage in the folder.
 */
@Configuration
public class ThemeConfig {

    @Bean
    public UserThemeInteractor userThemeInteractor(UserThemeGateway gateway, ThemeValuesCodec codec) {
        return new UserThemeInteractor(gateway, codec, Clock.systemUTC());
    }

    @Bean
    public StandardThemeInteractor standardThemeInteractor(StandardThemeGateway gateway,
                                                           DatabaseImageStorage imageStorage,
                                                           ThemeValuesCodec codec) {
        return new StandardThemeInteractor(gateway, imageStorage, codec);
    }

    @Bean
    public StandardThemeSeeder standardThemeSeeder(StandardThemeSource source, StandardThemeGateway gateway,
                                                   DatabaseImageStorage imageStorage, ImageDownloader downloader,
                                                   ThemeValuesCodec codec) {
        return new StandardThemeSeeder(source, gateway, imageStorage, downloader, codec, Clock.systemUTC());
    }

    @Bean
    public ImageDownloader themeImageDownloader(@Value("${app.themes.image-download}") boolean enabled,
                                                @Value("${app.themes.download-timeout}") Duration timeout,
                                                @Value("${app.themes.image-max-size}") DataSize maxSize) {
        return enabled ? new HttpImageDownloader(timeout, maxSize.toBytes()) : new DisabledImageDownloader();
    }
}
