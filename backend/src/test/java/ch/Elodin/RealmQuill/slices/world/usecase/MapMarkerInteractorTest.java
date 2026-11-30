package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerRequest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MapMarkerInteractorTest {

    private static final int LOCATION_ID = 3;
    private static final int SHOP_ID = 8;
    private static final int MARKER_ID = 5;

    private final MapMarkerGateway markerGateway = mock(MapMarkerGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    private final EntityNoteUpdater noteUpdater = mock(EntityNoteUpdater.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Location, Integer> locationGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Shop, Integer> shopGateway = mock(EntityGateway.class);
    private final MapMarkerInteractor interactor = new MapMarkerInteractor(markerGateway, catalog, noteUpdater);
    private final Location location = new Location();
    private final Shop shop = new Shop();

    @BeforeEach
    void setUp() {
        when(catalog.<Location, Integer>gatewayFor(Location.class)).thenReturn(locationGateway);
        when(catalog.<Shop, Integer>gatewayFor(Shop.class)).thenReturn(shopGateway);
        when(locationGateway.getById(LOCATION_ID)).thenReturn(location);
        when(shopGateway.getById(SHOP_ID)).thenReturn(shop);
        when(markerGateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void createKeepsPositionAsShareOfTheImage() {
        interactor.create(LOCATION_ID, new MapMarkerRequest(0.25, 1.0, "  Zum Anker ", "f", SHOP_ID, null));

        final ArgumentCaptor<MapMarker> saved = ArgumentCaptor.forClass(MapMarker.class);
        verify(markerGateway).save(saved.capture());
        assertSame(location, saved.getValue().getLocation());
        assertEquals(0.25, saved.getValue().getX());
        assertEquals(1.0, saved.getValue().getY());
        assertEquals("Zum Anker", saved.getValue().getLabel());
        assertEquals("f", saved.getValue().getFlag());
        assertSame(shop, saved.getValue().getShop());
        assertNull(saved.getValue().getNpc());
    }

    @Test
    void invalidMarkersAreRefused() {
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(LOCATION_ID, new MapMarkerRequest(1.2, 0.5, "A", null, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(LOCATION_ID, new MapMarkerRequest(0.5, null, "A", null, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(LOCATION_ID, new MapMarkerRequest(0.5, 0.5, " ", null, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(LOCATION_ID, new MapMarkerRequest(0.5, 0.5, "A", "Taverne", null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(LOCATION_ID, new MapMarkerRequest(0.5, 0.5, "A", "_a", null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(LOCATION_ID, new MapMarkerRequest(0.5, 0.5, "x".repeat(61), null, null, null)));
        verify(markerGateway, never()).save(any());
        assertNull(MapMarkerInteractor.validFlag(" "));
        assertEquals("taverne", MapMarkerInteractor.validFlag("taverne"));
        assertEquals("magische_gegenstaende", MapMarkerInteractor.validFlag("magische_gegenstaende"));
    }

    @Test
    void sharedNoteGoesToTheLinkedShop() {
        final MapMarker marker = new MapMarker();
        marker.setShop(shop);
        marker.setNoteSource(ch.Elodin.RealmQuill.slices.world.entity.MarkerNoteSource.SHOP);
        when(markerGateway.modify(org.mockito.ArgumentMatchers.eq(MARKER_ID), any())).thenAnswer(call -> {
            final java.util.function.Consumer<MapMarker> change = call.getArgument(1);
            change.accept(marker);
            return marker;
        });

        interactor.saveNote(MARKER_ID, "Wirt Bo");

        verify(noteUpdater).write(shop, "Wirt Bo");
        marker.setShop(null);
        assertSame(marker, marker.shownNoteOwner(), "without shop the own note is shown");
    }

    @Test
    void deleteRemovesTheNoteFirst() {
        final MapMarker marker = new MapMarker();
        when(markerGateway.getById(MARKER_ID)).thenReturn(marker);

        interactor.delete(MARKER_ID);

        final var order = inOrder(noteUpdater, markerGateway);
        order.verify(noteUpdater).remove(marker);
        order.verify(markerGateway).delete(marker);
    }
}
