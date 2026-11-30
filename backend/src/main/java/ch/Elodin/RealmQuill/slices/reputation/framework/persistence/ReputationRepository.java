package ch.Elodin.RealmQuill.slices.reputation.framework.persistence;

import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReputationRepository extends JpaRepository<Reputation, Integer> {

    @Query("SELECT r FROM Reputation r WHERE r.clan.id = :clanId")
    List<Reputation> findByClanId(@Param("clanId") int clanId);

    // Standings without location; old rows can be bound to a location and are kept apart.
    // LEFT JOIN: a path r.playerCharacter.id would be an inner join and drop the standings of the party.
    @Query("SELECT r FROM Reputation r LEFT JOIN r.playerCharacter pc WHERE r.clan.id = :clanId AND r.location IS NULL "
            + "AND ((:playerCharacterId IS NULL AND pc IS NULL) OR pc.id = :playerCharacterId) ORDER BY r.id")
    List<Reputation> findStandings(@Param("clanId") int clanId, @Param("playerCharacterId") Long playerCharacterId);

    @Query("SELECT r FROM Reputation r LEFT JOIN r.playerCharacter pc WHERE r.targetFaction.id = :factionId "
            + "AND ((:playerCharacterId IS NULL AND pc IS NULL) OR pc.id = :playerCharacterId) ORDER BY r.id")
    List<Reputation> findFactionStandings(@Param("factionId") int factionId, @Param("playerCharacterId") Long playerCharacterId);
}
