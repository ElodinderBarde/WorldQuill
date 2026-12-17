package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerItemRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapMarkerItemDTO;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MapMarkerItemInteractorTest {

    private static final int MARKER_ID = 4;
    private static final int ITEM_ID = 11;

    private MapMarkerItemGateway gateway;
    private MapMarkerItemInteractor interactor;

    @BeforeEach
    void setUp() {
        gateway = mock(MapMarkerItemGateway.class);
        final MapMarkerGateway markers = mock(MapMarkerGateway.class);
        final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
        final Campaign world = new Campaign();
        world.setCampaignName("Elodin");
        final MapMarker marker = new MapMarker();
        marker.setId(MARKER_ID);
        marker.setLabel("Alter Brunnen");
        marker.setCampaign(world);
        final Item item = new Item();
        item.setId(ITEM_ID);
        item.setItemName("Silberring");
        when(markers.findById(MARKER_ID)).thenReturn(Optional.of(marker));
        when(catalog.findById(Item.class, ITEM_ID)).thenReturn(Optional.of(item));
        when(gateway.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        interactor = new MapMarkerItemInteractor(gateway, markers, catalog);
    }

    @Test
    void anItemIsAddedWithTrimmedNoteAndTheNameOfItsMap() {
        final MapMarkerItemDTO added = interactor.add(new MapMarkerItemRequest(MARKER_ID, ITEM_ID, null, "  im Schacht "));

        assertEquals(1, added.quantity());
        assertEquals("im Schacht", added.note());
        assertEquals("Alter Brunnen", added.markerLabel());
        assertEquals("Elodin", added.mapName());
        assertNull(added.locationId());
        assertEquals("Silberring", added.itemName());
    }

    @Test
    void quantityAndNoteAreChecked() {
        assertThrows(IllegalArgumentException.class, () -> interactor.add(new MapMarkerItemRequest(MARKER_ID, ITEM_ID, 0, null)));
        assertThrows(IllegalArgumentException.class, () -> interactor.add(new MapMarkerItemRequest(MARKER_ID, ITEM_ID, 1, "x".repeat(201))));
        verify(gateway, never()).save(any());
    }

    @Test
    void aMarkerOfAnotherUserIsNotFound() {
        assertThrows(NotFoundException.class, () -> interactor.add(new MapMarkerItemRequest(99, ITEM_ID, 1, null)));
    }
}
