package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MapMarkerInteractorTest {

    private static final int LOCATION_ID = 3;
    private static final int SHOP_ID = 8;
    private static final int MARKER_ID = 5;
    private static final int CAMPAIGN_ID = 2;
    private static final int CITY_ID = 4;
    private static final long FLOOR_ID = 11L;
    private static final long OTHER_IMAGE_ID = 12L;
    private static final int LAYER_ID = 6;
    private static final MapScope PLACE = new MapScope.Place(LOCATION_ID);

    private final MapMarkerGateway markerGateway = mock(MapMarkerGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    private final EntityNoteUpdater noteUpdater = mock(EntityNoteUpdater.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Location, Integer> locationGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Shop, Integer> shopGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Campaign, Integer> campaignGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<MapLayer, Integer> layerGateway = mock(EntityGateway.class);
    private final InteriorFloorCheck floorCheck = mock(InteriorFloorCheck.class);
    private final DrawnFloorCheck drawnFloorCheck = mock(DrawnFloorCheck.class);
    private final MapMarkerInteractor interactor =
            new MapMarkerInteractor(markerGateway, catalog, noteUpdater, new MapScopes(catalog, floorCheck, drawnFloorCheck));
    private final Location location = new Location();
    private final Location city = new Location();
    private final Campaign campaign = new Campaign();
    private final Shop shop = new Shop();
    private final MapLayer layer = new MapLayer();

    @BeforeEach
    void setUp() {
        when(catalog.<Location, Integer>gatewayFor(Location.class)).thenReturn(locationGateway);
        when(catalog.<Shop, Integer>gatewayFor(Shop.class)).thenReturn(shopGateway);
        when(catalog.<Campaign, Integer>gatewayFor(Campaign.class)).thenReturn(campaignGateway);
        when(catalog.<MapLayer, Integer>gatewayFor(MapLayer.class)).thenReturn(layerGateway);
        when(layerGateway.getById(LAYER_ID)).thenReturn(layer);
        when(locationGateway.getById(LOCATION_ID)).thenReturn(location);
        when(locationGateway.getById(CITY_ID)).thenReturn(city);
        when(campaignGateway.getById(CAMPAIGN_ID)).thenReturn(campaign);
        doThrow(new NotFoundException("Stockwerk", OTHER_IMAGE_ID)).when(floorCheck).requireFloor(OTHER_IMAGE_ID);
        doThrow(new NotFoundException("Karten-Stockwerk", OTHER_IMAGE_ID)).when(drawnFloorCheck).requireDrawnFloor(OTHER_IMAGE_ID);
        when(shopGateway.getById(SHOP_ID)).thenReturn(shop);
        when(markerGateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void createKeepsPositionAsShareOfTheImage() {
        interactor.create(PLACE, new MapMarkerRequest(0.25, 1.0, "  Zum Anker ", "f", SHOP_ID, null));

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
                () -> interactor.create(PLACE, new MapMarkerRequest(1.2, 0.5, "A", null, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(PLACE, new MapMarkerRequest(0.5, null, "A", null, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, " ", null, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "A", "Taverne", null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "A", "_a", null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "x".repeat(61), null, null, null)));
        verify(markerGateway, never()).save(any());
        assertNull(MapMarkerInteractor.validFlag(" "));
        assertEquals("taverne", MapMarkerInteractor.validFlag("taverne"));
        assertEquals("magische_gegenstaende", MapMarkerInteractor.validFlag("magische_gegenstaende"));
        assertEquals("eigen:a1b2c3d4e5f6", MapMarkerInteractor.validFlag("eigen:a1b2c3d4e5f6"));
        assertThrows(IllegalArgumentException.class, () -> MapMarkerInteractor.validFlag("eigen:<script>"));
    }

    @Test
    void colorIsAKeyOfThePalette() {
        interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "A", null, null, null, null, "red", null, null, null, null));

        final ArgumentCaptor<MapMarker> saved = ArgumentCaptor.forClass(MapMarker.class);
        verify(markerGateway).save(saved.capture());
        assertEquals("red", saved.getValue().getColor());
        assertNull(MapMarkerInteractor.validColor(" "));
        assertThrows(IllegalArgumentException.class, () -> MapMarkerInteractor.validColor("#ff0000"));
        assertThrows(IllegalArgumentException.class, () -> MapMarkerInteractor.validColor("x".repeat(21)));
    }

    @Test
    void aCityOnTheWorldMapLeadsToItsPlaceMap() {
        interactor.create(new MapScope.World(CAMPAIGN_ID),
                new MapMarkerRequest(0.5, 0.5, "Hafenstadt", null, null, null, null, null, null, CITY_ID, null, null));

        final ArgumentCaptor<MapMarker> saved = ArgumentCaptor.forClass(MapMarker.class);
        verify(markerGateway).save(saved.capture());
        assertSame(campaign, saved.getValue().getCampaign());
        assertNull(saved.getValue().getLocation());
        assertSame(city, saved.getValue().getLinkedLocation());
    }

    @Test
    void aMarkerLiesOnALevelOrOnAll() {
        interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "Kanal", null, null, null, null, null, null, null, null, -1));
        interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "Brunnen", null, null, null));

        final ArgumentCaptor<MapMarker> saved = ArgumentCaptor.forClass(MapMarker.class);
        verify(markerGateway, times(2)).save(saved.capture());
        assertEquals(-1, saved.getAllValues().get(0).getLevel());
        assertNull(saved.getAllValues().get(1).getLevel());
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "Turm", null, null, null, null, null, null, null, null, 4)));
    }

    @Test
    void aMarkerLiesOnALayerOrOnNone() {
        interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "Wache", null, null, null, null, null, null, null, LAYER_ID, null));
        interactor.create(PLACE, new MapMarkerRequest(0.5, 0.5, "Brunnen", null, null, null));

        final ArgumentCaptor<MapMarker> saved = ArgumentCaptor.forClass(MapMarker.class);
        verify(markerGateway, times(2)).save(saved.capture());
        assertSame(layer, saved.getAllValues().get(0).getLayer());
        assertNull(saved.getAllValues().get(1).getLayer());
    }

    @Test
    void aFloorMustBeAnInteriorImage() {
        interactor.create(new MapScope.Floor(FLOOR_ID), new MapMarkerRequest(0.5, 0.5, "Theke", null, null, null));

        final ArgumentCaptor<MapMarker> saved = ArgumentCaptor.forClass(MapMarker.class);
        verify(markerGateway).save(saved.capture());
        assertEquals(FLOOR_ID, saved.getValue().getImageId());
        assertThrows(NotFoundException.class, () -> interactor.create(new MapScope.Floor(OTHER_IMAGE_ID),
                new MapMarkerRequest(0.5, 0.5, "Theke", null, null, null)));
        assertThrows(NotFoundException.class, () -> interactor.list(new MapScope.Floor(OTHER_IMAGE_ID)));
    }

    @Test
    void aMarkerOnTheDrawnFloorRemembersTheInteriorMap() {
        interactor.create(new MapScope.DrawnFloor(FLOOR_ID), new MapMarkerRequest(0.5, 0.5, "Theke", null, null, null));

        final ArgumentCaptor<MapMarker> saved = ArgumentCaptor.forClass(MapMarker.class);
        verify(markerGateway).save(saved.capture());
        assertEquals(FLOOR_ID, saved.getValue().getDrawnMapId());
        assertNull(saved.getValue().getImageId());
        assertNull(saved.getValue().getLocation());
        assertThrows(NotFoundException.class, () -> interactor.create(new MapScope.DrawnFloor(OTHER_IMAGE_ID),
                new MapMarkerRequest(0.5, 0.5, "Theke", null, null, null)));
        assertThrows(NotFoundException.class, () -> interactor.list(new MapScope.DrawnFloor(OTHER_IMAGE_ID)));
    }

    @Test
    void listReadsTheMarkersOfTheScope() {
        final MapMarker onWorld = new MapMarker();
        when(markerGateway.findOn(new MapScope.World(CAMPAIGN_ID))).thenReturn(List.of(onWorld));

        assertEquals(List.of(onWorld), interactor.list(new MapScope.World(CAMPAIGN_ID)));
        verify(campaignGateway).getById(CAMPAIGN_ID);
    }

    @Test
    void aDeletedFloorTakesItsMarkersAndNotes() {
        final MapMarker marker = new MapMarker();
        when(markerGateway.findOn(new MapScope.Floor(FLOOR_ID))).thenReturn(List.of(marker));

        interactor.deleteAllOnFloor(FLOOR_ID);

        final var order = inOrder(noteUpdater, markerGateway);
        order.verify(noteUpdater).remove(marker);
        order.verify(markerGateway).delete(marker);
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
