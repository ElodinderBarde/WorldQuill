package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.entity.QuestNpc;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class QuestNpcInteractorTest {

    private static final int QUEST_ID = 3;
    private static final int NPC_ID = 9;

    private QuestNpcGateway links;
    private EntityGatewayCatalog catalog;
    private QuestNpcInteractor interactor;
    private Quest quest;
    private Npc npc;

    @BeforeEach
    void setUp() {
        links = mock(QuestNpcGateway.class);
        catalog = mock(EntityGatewayCatalog.class);
        quest = new Quest();
        quest.setQuestID(QUEST_ID);
        npc = new Npc();
        when(catalog.findById(Quest.class, QUEST_ID)).thenReturn(Optional.of(quest));
        when(catalog.findById(Npc.class, NPC_ID)).thenReturn(Optional.of(npc));
        when(links.findByNpcId(NPC_ID)).thenReturn(List.of());
        when(links.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        interactor = new QuestNpcInteractor(links, catalog);
    }

    @Test
    void anNpcIsAddedWithItsTrimmedFunction() {
        final QuestNpc saved = interactor.add(QUEST_ID, NPC_ID, "  Auftraggeber ");

        assertSame(quest, saved.getQuest());
        assertSame(npc, saved.getNpc());
        assertEquals("Auftraggeber", saved.getFunction());
    }

    @Test
    void aBlankFunctionIsStoredAsNone() {
        assertNull(interactor.add(QUEST_ID, NPC_ID, "  ").getFunction());
    }

    @Test
    void anNpcIsInAQuestOnlyOnce() {
        final QuestNpc existing = new QuestNpc();
        existing.setQuest(quest);
        when(links.findByNpcId(NPC_ID)).thenReturn(List.of(existing));

        assertThrows(ConflictException.class, () -> interactor.add(QUEST_ID, NPC_ID, null));
        verify(links, never()).save(any());
    }

    @Test
    void aQuestOrNpcOfAnotherUserIsNotFound() {
        assertThrows(NotFoundException.class, () -> interactor.add(QUEST_ID + 1, NPC_ID, null));
        assertThrows(NotFoundException.class, () -> interactor.add(QUEST_ID, NPC_ID + 1, null));
    }

    @Test
    void aTooLongFunctionIsRefused() {
        final String tooLong = "x".repeat(QuestNpcInteractor.MAX_FUNCTION_LENGTH + 1);
        assertThrows(IllegalArgumentException.class, () -> interactor.add(QUEST_ID, NPC_ID, tooLong));
    }
}
