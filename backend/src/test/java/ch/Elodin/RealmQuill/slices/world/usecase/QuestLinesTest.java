package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.QuestRow;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class QuestLinesTest {

    private static QuestRow quest(int id, String name, Integer previous) {
        return new QuestRow(id, name, null, null, previous, false);
    }

    @Test
    void linesFollowThePreviousLinks() {
        final List<List<QuestRow>> lines = QuestLines.of(List.of(
                quest(3, "Finale", 2), quest(1, "Auftakt", null), quest(2, "Mitte", 1), quest(9, "Allein", null)));

        assertEquals(1, lines.size());
        assertEquals(List.of("Auftakt", "Mitte", "Finale"), lines.getFirst().stream().map(QuestRow::name).toList());
        final Map<Integer, String> positions = QuestLines.positions(lines);
        assertEquals("Auftakt 3/3", positions.get(3));
        assertNull(positions.get(9));
    }

    @Test
    void circleInOldDataDoesNotLoop() {
        assertTrue(QuestLines.of(List.of(quest(1, "A", 2), quest(2, "B", 1))).isEmpty());
    }

    @Test
    void reorderSetsEachPreviousQuest() {
        final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
        @SuppressWarnings("unchecked")
        final EntityGateway<Quest, Integer> gateway = mock(EntityGateway.class);
        when(catalog.<Quest, Integer>gatewayFor(Quest.class)).thenReturn(gateway);
        final Quest first = questEntity(1);
        final Quest second = questEntity(2);
        second.setPreviousQuest(first);
        first.setPreviousQuest(null);
        when(gateway.getById(1)).thenReturn(first);
        when(gateway.getById(2)).thenReturn(second);
        final QuestLineInteractor interactor = new QuestLineInteractor(mock(CampaignGateway.class), catalog);

        interactor.reorder(7, List.of(2, 1));

        assertNull(second.getPreviousQuest());
        assertSame(second, first.getPreviousQuest());
        assertThrows(IllegalArgumentException.class, () -> interactor.reorder(7, List.of(1)));
        assertThrows(IllegalArgumentException.class, () -> interactor.reorder(7, List.of(1, 1)));
    }

    private static Quest questEntity(int id) {
        final Quest quest = new Quest();
        quest.setQuestID(id);
        return quest;
    }
}
