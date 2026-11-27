package ch.Elodin.RealmQuill.core.framework.config;

import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Random;

@Configuration
public class RandomConfig {

    @Bean
    public RandomSelector randomSelector() {
        // java.util.Random is thread-safe; the selector is shared by all requests.
        return new RandomSelector(new Random());
    }
}
