package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.request.QuestCreateDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** A new quest belongs to a world of the user, never to a fixed world id. */
class QuestInteractorCampaignTest {

    private static final int FIRST_WORLD_ID = 4;
    private static final int SECOND_WORLD_ID = 9;
    private static final String OPEN = "offen";

    private QuestGateway questGateway;
    private EntityGateway<Campaign, Integer> campaignGateway;
    private QuestInteractor interactor;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        questGateway = mock(QuestGateway.class);
        campaignGateway = mock(EntityGateway.class);
        final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
        when(catalog.<Campaign, Integer>gatewayFor(Campaign.class)).thenReturn(campaignGateway);
        when(questGateway.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        interactor = new QuestInteractor(questGateway, catalog, mock(EntityNoteUpdater.class), mock(GameLog.class));
    }

    private static Campaign world(int id) {
        final Campaign campaign = new Campaign();
        campaign.setId(id);
        return campaign;
    }

    private static QuestCreateDTO quest(Integer campaignId) {
        final QuestCreateDTO request = new QuestCreateDTO();
        request.setQuestname("Die verlorene Glocke");
        request.setStatus(OPEN);
        request.setCampaignId(campaignId);
        return request;
    }

    @Test
    void withoutIdTheFirstWorldOfTheUserIsUsed() {
        when(campaignGateway.findAll()).thenReturn(List.of(world(SECOND_WORLD_ID), world(FIRST_WORLD_ID)));

        final Quest quest = interactor.create(quest(null));

        assertEquals(FIRST_WORLD_ID, quest.getCampaign().getId());
    }

    @Test
    void givenIdIsUsed() {
        when(campaignGateway.getById(SECOND_WORLD_ID)).thenReturn(world(SECOND_WORLD_ID));

        final Quest quest = interactor.create(quest(SECOND_WORLD_ID));

        assertEquals(SECOND_WORLD_ID, quest.getCampaign().getId());
    }

    @Test
    void withoutAnyWorldTheQuestIsRejected() {
        when(campaignGateway.findAll()).thenReturn(List.of());

        final IllegalArgumentException exception =
                assertThrows(IllegalArgumentException.class, () -> interactor.create(quest(null)));

        assertEquals(QuestInteractor.NO_WORLD, exception.getMessage());
        verify(questGateway, never()).save(any());
    }
}
