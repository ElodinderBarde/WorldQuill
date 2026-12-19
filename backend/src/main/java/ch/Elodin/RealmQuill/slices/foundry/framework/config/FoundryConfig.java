package ch.Elodin.RealmQuill.slices.foundry.framework.config;

import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryChannel;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryLinkGateway;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryRelayInteractor;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryTokens;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.security.SecureRandom;
import java.time.Clock;

@Configuration
public class FoundryConfig {

    @Bean
    public FoundryRelayInteractor foundryRelayInteractor(FoundryLinkGateway links, FoundryChannel channel) {
        return new FoundryRelayInteractor(links, channel, new FoundryTokens(new SecureRandom()), Clock.systemUTC());
    }
}
