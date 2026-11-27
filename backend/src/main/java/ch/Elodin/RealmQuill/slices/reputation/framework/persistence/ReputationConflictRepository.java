package ch.Elodin.RealmQuill.slices.reputation.framework.persistence;

import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflictKey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReputationConflictRepository extends JpaRepository<ReputationConflict, ReputationConflictKey> {
}
