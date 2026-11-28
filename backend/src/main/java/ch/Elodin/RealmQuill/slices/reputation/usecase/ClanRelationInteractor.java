package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.slices.clan.usecase.ClanGateway;
import ch.Elodin.RealmQuill.slices.reputation.entity.ClanRelation;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflictKey;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Relations between clans. One relation per pair of clans; it counts in both directions. */
public class ClanRelationInteractor {

    private static final int MAX_NOTES_LENGTH = 255;

    private final ClanRelationGateway relationGateway;
    private final ClanGateway clanGateway;

    public ClanRelationInteractor(ClanRelationGateway relationGateway, ClanGateway clanGateway) {
        this.relationGateway = relationGateway;
        this.clanGateway = clanGateway;
    }

    public List<ReputationConflict> getAll() {
        return relationGateway.findAll();
    }

    /** Creates or replaces the relation of the two clans; an older row in the other direction is removed. */
    @Transactional
    public ReputationConflict set(int sourceClanId, int targetClanId, ClanRelation relation, String notes) {
        if (sourceClanId == targetClanId) {
            throw new IllegalArgumentException("Ein Clan hat keine Beziehung zu sich selbst.");
        }
        if (relation == null) {
            throw new IllegalArgumentException("Beziehung fehlt.");
        }
        if (notes != null && notes.length() > MAX_NOTES_LENGTH) {
            throw new IllegalArgumentException("Die Notiz ist laenger als " + MAX_NOTES_LENGTH + " Zeichen.");
        }
        final List<ReputationConflict> existing = relationGateway.findBetween(sourceClanId, targetClanId);
        final ReputationConflict kept = existing.stream()
                .filter(row -> row.getId().getSourceClanId() == sourceClanId)
                .findFirst()
                .orElseGet(() -> newRelation(sourceClanId, targetClanId));
        relationGateway.deleteAll(existing.stream().filter(row -> row != kept).toList());
        kept.setRelation(relation);
        kept.setNotes(notes == null || notes.isBlank() ? null : notes.trim());
        return relationGateway.save(kept);
    }

    @Transactional
    public void delete(int firstClanId, int secondClanId) {
        relationGateway.deleteAll(relationGateway.findBetween(firstClanId, secondClanId));
    }

    private ReputationConflict newRelation(int sourceClanId, int targetClanId) {
        final ReputationConflict relation = new ReputationConflict();
        relation.setId(new ReputationConflictKey(sourceClanId, targetClanId));
        relation.setSourceClan(clanGateway.getById(sourceClanId));
        relation.setTargetClan(clanGateway.getById(targetClanId));
        return relation;
    }
}
