package ch.Elodin.RealmQuill.slices.theme.framework.config;

import ch.Elodin.RealmQuill.slices.theme.usecase.ThemeValuesCodec;
import ch.Elodin.RealmQuill.slices.theme.usecase.UserThemeGateway;
import ch.Elodin.RealmQuill.slices.theme.usecase.UserThemeInteractor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class ThemeConfig {

    @Bean
    public UserThemeInteractor userThemeInteractor(UserThemeGateway gateway, ThemeValuesCodec codec) {
        return new UserThemeInteractor(gateway, codec, Clock.systemUTC());
    }
}
