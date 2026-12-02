package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanRemovalListener;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;

import java.util.List;

/**
 * Standings with a deleted clan and its relations go with the clan. The tables have no foreign key to the clan,
 * so without this step orphaned rows would remain. The history goes with each standing (ON DELETE CASCADE).
 */
public class ReputationClanRemoval implements ClanRemovalListener {

    private final ReputationGateway reputationGateway;
    private final ClanRelationGateway relationGateway;

    public ReputationClanRemoval(ReputationGateway reputationGateway, ClanRelationGateway relationGateway) {
        this.reputationGateway = reputationGateway;
        this.relationGateway = relationGateway;
    }

    @Override
    public void beforeClanRemoved(Clan clan) {
        reputationGateway.findByClanId(clan.getId()).forEach(reputationGateway::delete);
        final List<ReputationConflict> relations = relationGateway.findAll().stream()
                .filter(relation -> involves(relation, clan.getId()))
                .toList();
        relationGateway.deleteAll(relations);
    }

    private static boolean involves(ReputationConflict relation, int clanId) {
        return isClan(relation.getSourceClan(), clanId) || isClan(relation.getTargetClan(), clanId);
    }

    private static boolean isClan(Clan clan, int clanId) {
        return clan != null && clan.getId() == clanId;
    }
}
