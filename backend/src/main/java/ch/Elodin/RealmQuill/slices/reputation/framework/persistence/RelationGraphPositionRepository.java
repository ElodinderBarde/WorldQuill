package ch.Elodin.RealmQuill.slices.reputation.framework.persistence;

import ch.Elodin.RealmQuill.slices.reputation.entity.RelationGraphPosition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RelationGraphPositionRepository extends JpaRepository<RelationGraphPosition, Integer> {

    Optional<RelationGraphPosition> findByClanId(Integer clanId);

    Optional<RelationGraphPosition> findByFactionId(Integer factionId);
}
