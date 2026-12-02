package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ReputationClanRemovalTest {

    private static final int REMOVED = 1;
    private static final int OTHER = 2;
    private static final int THIRD = 3;

    private final ReputationGateway reputationGateway = mock(ReputationGateway.class);
    private final ClanRelationGateway relationGateway = mock(ClanRelationGateway.class);
    private final ReputationClanRemoval removal = new ReputationClanRemoval(reputationGateway, relationGateway);

    @Test
    void removesTheStandingsAndOnlyTheRelationsOfTheClan() {
        final Clan removed = clan(REMOVED);
        final Reputation standing = new Reputation();
        final ReputationConflict asSource = relation(removed, clan(OTHER));
        final ReputationConflict asTarget = relation(clan(THIRD), removed);
        final ReputationConflict unrelated = relation(clan(OTHER), clan(THIRD));
        when(reputationGateway.findByClanId(REMOVED)).thenReturn(List.of(standing));
        when(relationGateway.findAll()).thenReturn(List.of(asSource, unrelated, asTarget));

        removal.beforeClanRemoved(removed);

        verify(reputationGateway).delete(standing);
        verify(relationGateway).deleteAll(List.of(asSource, asTarget));
    }

    private static Clan clan(int id) {
        final Clan clan = new Clan();
        clan.setId(id);
        return clan;
    }

    private static ReputationConflict relation(Clan source, Clan target) {
        final ReputationConflict relation = new ReputationConflict();
        relation.setSourceClan(source);
        relation.setTargetClan(target);
        return relation;
    }
}
