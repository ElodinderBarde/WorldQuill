package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationEvent;

import java.util.List;

public interface ReputationEventGateway {

    ReputationEvent save(ReputationEvent event);

    /** Newest first. */
    List<ReputationEvent> findByReputationId(int reputationId);
}
