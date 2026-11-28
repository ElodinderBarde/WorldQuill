package ch.Elodin.RealmQuill.slices.reputation.framework.persistence;

import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflictKey;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReputationConflictRepository extends JpaRepository<ReputationConflict, ReputationConflictKey> {

    @Query("SELECT r FROM ReputationConflict r WHERE (r.id.sourceClanId = :first AND r.id.targetClanId = :second) "
            + "OR (r.id.sourceClanId = :second AND r.id.targetClanId = :first)")
    List<ReputationConflict> findBetween(@Param("first") int firstClanId, @Param("second") int secondClanId);
}
