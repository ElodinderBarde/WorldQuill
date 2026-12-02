package ch.Elodin.RealmQuill.slices.family.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.family.entity.FamilyRelation;
import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.StatsGateway;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** Relatives that the user enters by hand (NPC page, create page). */
class FamilyTreeInteractorRelativeTest {

    private static final int NPC_ID = 1;
    private static final int RELATIVE_ID = 2;

    /** Relation table in memory. */
    private final List<FamilyRelation> relations = new ArrayList<>();
    private final Npc npc = npc(NPC_ID);
    private final Npc relative = npc(RELATIVE_ID);
    private FamilyTreeInteractor interactor;

    @BeforeEach
    void setUp() {
        final NpcGateway npcGateway = mock(NpcGateway.class);
        when(npcGateway.getById(NPC_ID)).thenReturn(npc);
        when(npcGateway.getById(RELATIVE_ID)).thenReturn(relative);

        final FamilyRelationGateway relationGateway = mock(FamilyRelationGateway.class);
        when(relationGateway.save(any())).thenAnswer(call -> {
            relations.add(call.getArgument(0));
            return call.getArgument(0);
        });
        when(relationGateway.findBetween(any(), any())).thenAnswer(call -> relations.stream()
                .filter(relation -> relation.getSourceNpc() == call.getArgument(0)
                        && relation.getRelatedNpc() == call.getArgument(1))
                .toList());
        when(relationGateway.exists(any(), any(), any())).thenAnswer(call -> relations.stream()
                .anyMatch(relation -> relation.getSourceNpc() == call.getArgument(0)
                        && relation.getRelatedNpc() == call.getArgument(1)
                        && relation.getRelationType() == call.getArgument(2)));
        doAnswer(call -> relations.removeAll(call.getArgument(0))).when(relationGateway).deleteAll(anyList());

        interactor = new FamilyTreeInteractor(mock(NpcGeneratorInteractor.class), npcGateway, mock(StatsGateway.class),
                relationGateway, mock(EntityGatewayCatalog.class), mock(RandomSelector.class), mock(RelativeAgeRule.class));
    }

    @Test
    void addRelative_savesBothDirections() {
        interactor.addRelative(NPC_ID, RELATIVE_ID, RelationType.PARENT);

        assertEquals(RelationType.PARENT, typeBetween(npc, relative));
        assertEquals(RelationType.CHILD, typeBetween(relative, npc));
    }

    @Test
    void addRelative_replacesTheOlderRelationOfThePair() {
        interactor.addRelative(NPC_ID, RELATIVE_ID, RelationType.PARENT);
        interactor.addRelative(NPC_ID, RELATIVE_ID, RelationType.SIBLING);

        assertEquals(2, relations.size());
        assertEquals(RelationType.SIBLING, typeBetween(npc, relative));
        assertEquals(RelationType.SIBLING, typeBetween(relative, npc));
    }

    @Test
    void addRelative_rejectsTheNpcItself() {
        assertThrows(IllegalArgumentException.class,
                () -> interactor.addRelative(NPC_ID, NPC_ID, RelationType.SIBLING));
    }

    @Test
    void addRelative_rejectsAMissingRole() {
        assertThrows(IllegalArgumentException.class, () -> interactor.addRelative(NPC_ID, RELATIVE_ID, null));
    }

    @Test
    void removeRelative_removesBothDirections() {
        interactor.addRelative(NPC_ID, RELATIVE_ID, RelationType.PARTNER);

        interactor.removeRelative(RELATIVE_ID, NPC_ID);

        assertTrue(relations.isEmpty());
    }

    private RelationType typeBetween(Npc source, Npc related) {
        final List<FamilyRelation> found = relations.stream()
                .filter(relation -> relation.getSourceNpc() == source && relation.getRelatedNpc() == related)
                .toList();
        assertEquals(1, found.size());
        return found.getFirst().getRelationType();
    }

    private static Npc npc(int id) {
        final Npc npc = new Npc();
        npc.setNpc_ID(id);
        return npc;
    }
}
