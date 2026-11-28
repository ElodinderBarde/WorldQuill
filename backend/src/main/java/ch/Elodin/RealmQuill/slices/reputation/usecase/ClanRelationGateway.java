package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;

import java.util.List;

public interface ClanRelationGateway {

    List<ReputationConflict> findAll();

    /** Rows between the two clans, in either direction. */
    List<ReputationConflict> findBetween(int firstClanId, int secondClanId);

    ReputationConflict save(ReputationConflict relation);

    void deleteAll(List<ReputationConflict> relations);
}
