package ch.Elodin.RealmQuill.slices.gamelog.framework.config;

import ch.Elodin.RealmQuill.slices.gamelog.usecase.GameLogEntryGateway;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.GameLogInteractor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class GameLogConfig {

    // Also the bean of the port GameLog (core): the slices that report actions get this interactor.
    // System zone: the statistics count days as the game master sees them.
    @Bean
    public GameLogInteractor gameLogInteractor(GameLogEntryGateway gateway) {
        return new GameLogInteractor(gateway, Clock.systemDefaultZone());
    }
}
