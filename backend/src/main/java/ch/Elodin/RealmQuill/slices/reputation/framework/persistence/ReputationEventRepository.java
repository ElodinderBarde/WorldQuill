package ch.Elodin.RealmQuill.slices.reputation.framework.persistence;

import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationEvent;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReputationEventRepository extends JpaRepository<ReputationEvent, Long> {

    List<ReputationEvent> findByReputationIdOrderByCreatedAtDescIdDesc(int reputationId);

    List<ReputationEvent> findByCausedById(long causedById);
}
