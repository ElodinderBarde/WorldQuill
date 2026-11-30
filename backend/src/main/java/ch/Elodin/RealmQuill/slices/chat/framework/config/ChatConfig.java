package ch.Elodin.RealmQuill.slices.chat.framework.config;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatGateway;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatInteractor;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatNotifier;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatTokens;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.security.SecureRandom;
import java.time.Clock;

@Configuration
public class ChatConfig {

    @Bean
    public ChatInteractor chatInteractor(ChatGateway gateway, ChatNotifier notifier, ImageStorage imageStorage) {
        return new ChatInteractor(gateway, notifier, imageStorage, new ChatTokens(new SecureRandom()), Clock.systemUTC());
    }
}
