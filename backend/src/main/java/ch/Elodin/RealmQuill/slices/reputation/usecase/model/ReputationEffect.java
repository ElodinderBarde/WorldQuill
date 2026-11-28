package ch.Elodin.RealmQuill.slices.reputation.usecase.model;

import ch.Elodin.RealmQuill.slices.reputation.entity.ClanRelation;
import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;

/**
 * Effect of a change on one standing. relation: null for the direct change, else the clan relation it spread over.
 * reputation is not saved yet in a preview of a new standing.
 */
public record ReputationEffect(Reputation reputation, ClanRelation relation, int amountBefore, int change) {

    public int amountAfter() {
        return amountBefore + change;
    }
}
