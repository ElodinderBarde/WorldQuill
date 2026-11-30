package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;

import java.util.List;
import java.util.Optional;

public interface ReputationGateway extends EntityGateway<Reputation, Integer> {

    /** Standing of the party (playerCharacterId null) or of a player character with a clan, without location. */
    Optional<Reputation> findStanding(int clanId, Long playerCharacterId);

    /** Standing of the party (playerCharacterId null) or of a character with a faction. */
    Optional<Reputation> findFactionStanding(int factionId, Long playerCharacterId);

    List<Reputation> findByClanId(int clanId);
}
