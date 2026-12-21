package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteWriter;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldContents;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldPart;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldRemovalPreviewDTO;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** The delete of a world: only own worlds, rows first, then the other slices, then the notes. */
class WorldRemovalInteractorTest {

    private static final int WORLD_ID = 4;

    private CampaignGateway campaigns;
    private WorldRemovalStore store;
    private EntityNoteWriter notes;
    private WorldRemovalListener listener;
    private WorldRemovalInteractor interactor;
    private WorldContents contents;

    @BeforeEach
    void setUp() {
        campaigns = mock(CampaignGateway.class);
        store = mock(WorldRemovalStore.class);
        notes = mock(EntityNoteWriter.class);
        listener = mock(WorldRemovalListener.class);
        interactor = new WorldRemovalInteractor(campaigns, store, notes, List.of(listener));
        final Campaign world = new Campaign();
        world.setId(WORLD_ID);
        world.setCampaignName("Aurelia");
        contents = new WorldContents(WORLD_ID, Map.of(WorldPart.PLACE, List.of(1, 2), WorldPart.NPC, List.of(5)), List.of(11L, 12L));
        when(campaigns.getById(WORLD_ID)).thenReturn(world);
        when(store.contentsOf(WORLD_ID)).thenReturn(contents);
    }

    @Test
    void removeDeletesRowsThenTellsTheOtherSlicesThenDeletesTheNotes() {
        interactor.remove(WORLD_ID);

        final InOrder order = inOrder(store, listener, notes);
        order.verify(store).removeAll(contents);
        order.verify(listener).worldRemoved(contents);
        order.verify(notes).delete(11L);
        order.verify(notes).delete(12L);
    }

    @Test
    void removeOfAForeignWorldChangesNothing() {
        when(campaigns.getById(99)).thenThrow(new NotFoundException("Kampagne", 99));

        assertThrows(NotFoundException.class, () -> interactor.remove(99));

        verify(store, never()).removeAll(any());
        verify(listener, never()).worldRemoved(any());
    }

    @Test
    void previewCountsTheContents() {
        final WorldRemovalPreviewDTO preview = interactor.preview(WORLD_ID);

        assertEquals(new WorldRemovalPreviewDTO(WORLD_ID, "Aurelia", 2, 0, 0, 1, 0, 0, 0), preview);
        verify(store, never()).removeAll(any());
    }
}
