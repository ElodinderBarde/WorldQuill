package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.player.usecase.PartyInteractor;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldEntryRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldSetupRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldSetupRequest.SettlementSetup;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class WorldSetupInteractorTest {

    private static final int NEW_CAMPAIGN_ID = 7;
    private static final int NEW_FACTION_ID = 3;
    private static final String WORLD = "Aurelia";

    private CampaignGateway campaignGateway;
    private EntityNoteUpdater noteUpdater;
    private WorldEntryInteractor entryInteractor;
    private PartyInteractor partyInteractor;
    private WorldSetupInteractor interactor;

    @BeforeEach
    void setUp() {
        campaignGateway = mock(CampaignGateway.class);
        noteUpdater = mock(EntityNoteUpdater.class);
        entryInteractor = mock(WorldEntryInteractor.class);
        partyInteractor = mock(PartyInteractor.class);
        when(campaignGateway.findAll()).thenReturn(List.of());
        when(campaignGateway.save(any())).thenAnswer(invocation -> {
            final Campaign campaign = invocation.getArgument(0);
            campaign.setId(NEW_CAMPAIGN_ID);
            return campaign;
        });
        when(entryInteractor.create(anyInt(), any())).thenReturn(
                WorldNodeDTO.leaf(WorldNodeType.FACTION, NEW_FACTION_ID, "Fraktion", null));
        interactor = new WorldSetupInteractor(campaignGateway, noteUpdater, entryInteractor, partyInteractor);
    }

    private static WorldSetupRequest onlyName(String name) {
        return new WorldSetupRequest(name, null, null, null);
    }

    @Test
    void createsWorldWithTrimmedNameOnly() {
        final Campaign campaign = interactor.create(onlyName("  " + WORLD + "  "));

        assertEquals(WORLD, campaign.getCampaignName());
        verify(noteUpdater, never()).write(any(), anyString());
        verify(entryInteractor, never()).create(anyInt(), any());
        verify(partyInteractor, never()).create(anyString());
    }

    @Test
    void descriptionBecomesTheNoteOfTheWorld() {
        interactor.create(new WorldSetupRequest(WORLD, "# Aurelia", null, null));

        verify(noteUpdater).write(any(Campaign.class), eq("# Aurelia"));
    }

    @Test
    void rejectsMissingTooLongAndTakenNames() {
        assertThrows(IllegalArgumentException.class, () -> interactor.create(onlyName("   ")));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(onlyName(null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(onlyName("x".repeat(WorldSetupInteractor.MAX_WORLD_NAME_LENGTH + 1))));

        final Campaign existing = new Campaign();
        existing.setCampaignName(WORLD);
        when(campaignGateway.findAll()).thenReturn(List.of(existing));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(onlyName("aurelia")));

        verify(campaignGateway, never()).save(any());
    }

    @Test
    void settlementGoesIntoTheNewFaction() {
        interactor.create(new WorldSetupRequest(WORLD, null,
                new SettlementSetup(WorldNodeType.CITY, "Hafenstadt", "Konfoederation"), null));

        final ArgumentCaptor<WorldEntryRequest> entries = ArgumentCaptor.forClass(WorldEntryRequest.class);
        verify(entryInteractor, times(2)).create(eq(NEW_CAMPAIGN_ID), entries.capture());
        final WorldEntryRequest faction = entries.getAllValues().get(0);
        final WorldEntryRequest city = entries.getAllValues().get(1);
        assertEquals(WorldNodeType.FACTION, faction.type());
        assertEquals("Konfoederation", faction.name());
        assertEquals(WorldNodeType.CITY, city.type());
        assertEquals(WorldNodeType.FACTION, city.parentType());
        assertEquals(NEW_FACTION_ID, city.parentId());
    }

    @Test
    void settlementWithoutFactionHasNoParent() {
        interactor.create(new WorldSetupRequest(WORLD, null,
                new SettlementSetup(WorldNodeType.VILLAGE, "Mühlbach", "  "), null));

        final ArgumentCaptor<WorldEntryRequest> entry = ArgumentCaptor.forClass(WorldEntryRequest.class);
        verify(entryInteractor).create(eq(NEW_CAMPAIGN_ID), entry.capture());
        assertEquals(WorldNodeType.VILLAGE, entry.getValue().type());
        assertNull(entry.getValue().parentType());
        assertNull(entry.getValue().parentId());
    }

    @Test
    void settlementWithoutNameIsSkipped() {
        interactor.create(new WorldSetupRequest(WORLD, null, new SettlementSetup(WorldNodeType.CITY, " ", null), null));

        verify(entryInteractor, never()).create(anyInt(), any());
    }

    @Test
    void onlyCityVillageOrSiteIsAFirstSettlement() {
        final WorldSetupRequest request = new WorldSetupRequest(WORLD, null,
                new SettlementSetup(WorldNodeType.SHOP, "Laden", null), null);

        assertThrows(IllegalArgumentException.class, () -> interactor.create(request));
    }

    @Test
    void partyIsCreatedWhenNamed() {
        interactor.create(new WorldSetupRequest(WORLD, null, null, "Die Gefaehrten"));

        verify(partyInteractor).create("Die Gefaehrten");
    }
}
