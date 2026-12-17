package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteWriter;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Bulk actions of the NPC list work only on own NPCs. */
class NpcBulkInteractorTest {

    private static final int WORLD_ID = 3;

    private NpcGateway npcGateway;
    private NpcRemovalStore removalStore;
    private EntityNoteWriter noteWriter;
    private EntityGateway<Location, Integer> locationGateway;
    private NpcBulkInteractor interactor;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        npcGateway = mock(NpcGateway.class);
        removalStore = mock(NpcRemovalStore.class);
        noteWriter = mock(EntityNoteWriter.class);
        locationGateway = mock(EntityGateway.class);
        final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
        when(catalog.<Location, Integer>gatewayFor(Location.class)).thenReturn(locationGateway);
        interactor = new NpcBulkInteractor(npcGateway, removalStore, catalog, new EntityNoteUpdater(noteWriter), new RandomSelector(new Random(1)));
    }

    private static Npc npc(int id, Long noteId) {
        final Npc npc = new Npc();
        npc.setNpc_ID(id);
        npc.setNoteId(noteId);
        return npc;
    }

    private static Campaign world() {
        final Campaign campaign = new Campaign();
        campaign.setId(WORLD_ID);
        return campaign;
    }

    @Test
    void removeDeletesOnlyOwnNpcsWithTheirNotes() {
        final Npc withNote = npc(1, 77L);
        when(npcGateway.findOwnIds(List.of(1, 2, 9))).thenReturn(List.of(1, 2));
        when(npcGateway.getById(1)).thenReturn(withNote);
        when(npcGateway.getById(2)).thenReturn(npc(2, null));

        assertEquals(2, interactor.remove(List.of(1, 2, 9)));

        verify(noteWriter).delete(77L);
        verify(removalStore).removeAll(List.of(1, 2));
        // A changed (managed) NPC would be written back to its deleted row at commit: optimistic locking error.
        assertEquals(77L, withNote.getNoteId());
    }

    @Test
    void removeMatchingReadsEveryPage() {
        final NpcFilterRequest filter = new NpcFilterRequest();
        final int total = PageQuery.MAX_SIZE + 1;
        when(npcGateway.findPage(eq(filter), eq(new PageQuery(0, PageQuery.MAX_SIZE))))
                .thenReturn(new PageResult<>(List.of(npc(1, null)), 0, PageQuery.MAX_SIZE, total));
        when(npcGateway.findPage(eq(filter), eq(new PageQuery(1, PageQuery.MAX_SIZE))))
                .thenReturn(new PageResult<>(List.of(npc(2, null)), 1, PageQuery.MAX_SIZE, total));

        assertEquals(2, interactor.removeMatching(filter));
        verify(removalStore).removeAll(List.of(1, 2));
    }

    @Test
    void nothingToRemoveTouchesNoTable() {
        assertEquals(0, interactor.remove(List.of()));
        verify(removalStore, never()).removeAll(any());
    }

    @Test
    void npcsWithoutPlaceGetAPlaceOfTheirWorld() {
        final Location place = new Location();
        place.setCampaign(world());
        final Location placed = new Location();
        final Npc unplaced = npc(1, null);
        unplaced.setCampaign(world());
        final Npc alreadyPlaced = npc(2, null);
        alreadyPlaced.setCampaign(world());
        alreadyPlaced.setLocation(placed);
        final Npc withoutWorld = npc(3, null);
        when(locationGateway.findAll()).thenReturn(List.of(place));
        when(npcGateway.findPage(any(), any())).thenReturn(new PageResult<>(List.of(unplaced, alreadyPlaced, withoutWorld), 0,
                PageQuery.MAX_SIZE, 3));

        assertEquals(1, interactor.placeUnplaced(new NpcFilterRequest()));
        assertSame(place, unplaced.getLocation());
        assertSame(placed, alreadyPlaced.getLocation());
        assertNull(withoutWorld.getLocation());
    }
}
