package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.quest.entity.EnumQuest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.request.QuestCreateDTO;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Editing a quest changes its details and conditions; status and "active" stay. */
class QuestInteractorUpdateTest {

    private static final int QUEST_ID = 7;

    private QuestGateway questGateway;
    private QuestInteractor interactor;
    private Quest stored;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        questGateway = mock(QuestGateway.class);
        stored = new Quest();
        stored.setQuestName("Alt");
        stored.setStatus(EnumQuest.abgeschlossen);
        stored.setActive(true);
        stored.setStartCondition("alt");
        when(questGateway.modify(anyInt(), any())).thenAnswer(invocation -> {
            invocation.<Consumer<Quest>>getArgument(1).accept(stored);
            return stored;
        });
        interactor = new QuestInteractor(questGateway, mock(EntityGatewayCatalog.class), mock(EntityNoteUpdater.class),
                mock(GameLog.class));
    }

    @Test
    void aQuestWithoutPlaceCannotBePosted_withPlaceItCan() {
        assertThrows(IllegalArgumentException.class, () -> interactor.setPosted(QUEST_ID, true));
        stored.setQuestlocation(new ch.Elodin.RealmQuill.slices.world.entity.Location());

        interactor.setPosted(QUEST_ID, true);

        assertTrue(stored.isPosted());
        interactor.setPosted(QUEST_ID, false);
        assertEquals(false, stored.isPosted());
    }

    @Test
    void updateChangesDetailsAndKeepsStatus() {
        final QuestCreateDTO request = new QuestCreateDTO();
        request.setQuestname("Die verlorene Glocke");
        request.setStartCondition("  Nach dem Erntefest ");
        request.setEndCondition(" ");

        final Quest updated = interactor.update(QUEST_ID, request);

        assertEquals("Die verlorene Glocke", updated.getQuestName());
        assertEquals("Nach dem Erntefest", updated.getStartCondition());
        assertNull(updated.getEndCondition());
        assertEquals(EnumQuest.abgeschlossen, updated.getStatus());
        assertTrue(updated.isActive());
    }

    @Test
    void aQuestCannotFollowItself() {
        final QuestCreateDTO request = new QuestCreateDTO();
        request.setPreviousQuestId(QUEST_ID);

        assertThrows(IllegalArgumentException.class, () -> interactor.update(QUEST_ID, request));
        verify(questGateway, never()).modify(anyInt(), any());
    }
}
