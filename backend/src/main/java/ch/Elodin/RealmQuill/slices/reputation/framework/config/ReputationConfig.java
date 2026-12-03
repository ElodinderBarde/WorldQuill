package ch.Elodin.RealmQuill.slices.reputation.framework.config;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanGateway;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterGateway;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationSpread;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ClanRelationGateway;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ClanRelationInteractor;
import ch.Elodin.RealmQuill.slices.reputation.usecase.RelationGraphLayoutInteractor;
import ch.Elodin.RealmQuill.slices.reputation.usecase.RelationGraphPositionGateway;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ReputationClanRemoval;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ReputationEventGateway;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ReputationGateway;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ReputationInteractor;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** Wiring of the reputation slice. */
@Configuration
public class ReputationConfig {

    @Bean
    public ReputationInteractor reputationInteractor(ReputationGateway reputationGateway, ReputationEventGateway eventGateway,
                                                     ClanRelationGateway relationGateway, ClanGateway clanGateway,
                                                     PlayerCharacterGateway playerCharacterGateway,
                                                     EntityGatewayCatalog gatewayCatalog, GameLog gameLog) {
        return new ReputationInteractor(reputationGateway, eventGateway, relationGateway, clanGateway,
                playerCharacterGateway, new ReputationSpread(), Clock.systemUTC(), gatewayCatalog, gameLog);
    }

    @Bean
    public ReputationClanRemoval reputationClanRemoval(ReputationGateway reputationGateway,
                                                       ClanRelationGateway relationGateway) {
        return new ReputationClanRemoval(reputationGateway, relationGateway);
    }

    @Bean
    public ClanRelationInteractor clanRelationInteractor(ClanRelationGateway relationGateway, ClanGateway clanGateway) {
        return new ClanRelationInteractor(relationGateway, clanGateway);
    }

    @Bean
    public RelationGraphLayoutInteractor relationGraphLayoutInteractor(RelationGraphPositionGateway positionGateway,
                                                                       ClanGateway clanGateway, EntityGatewayCatalog gatewayCatalog) {
        return new RelationGraphLayoutInteractor(positionGateway, clanGateway, gatewayCatalog);
    }
}
