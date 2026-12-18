package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;
import ch.Elodin.RealmQuill.slices.world.entity.MapZone;
import ch.Elodin.RealmQuill.slices.world.entity.ZonePoint;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapZoneRequest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MapZoneInteractorTest {

    private static final int LOCATION_ID = 3;
    private static final int CAMPAIGN_ID = 2;
    private static final long FLOOR_ID = 11L;
    private static final long OTHER_IMAGE_ID = 12L;
    private static final double HALF = 0.5;
    private static final int LAYER_ID = 6;
    private static final List<ZonePoint> TRIANGLE =
            List.of(new ZonePoint(0.1, 0.1), new ZonePoint(0.9, 0.1), new ZonePoint(HALF, 0.8));

    private final MapZoneGateway zoneGateway = mock(MapZoneGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    private final InteriorFloorCheck floorCheck = mock(InteriorFloorCheck.class);
    private final DrawnFloorCheck drawnFloorCheck = mock(DrawnFloorCheck.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Location, Integer> locationGateway = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Campaign, Integer> campaignGateway = mock(EntityGateway.class);
    private final MapZoneInteractor interactor = new MapZoneInteractor(zoneGateway, new MapScopes(catalog, floorCheck, drawnFloorCheck));
    private final Location location = new Location();
    private final Campaign campaign = new Campaign();
    @SuppressWarnings("unchecked")
    private final EntityGateway<MapLayer, Integer> layerGateway = mock(EntityGateway.class);
    private final MapLayer layer = new MapLayer();

    @BeforeEach
    void setUp() {
        when(catalog.<Location, Integer>gatewayFor(Location.class)).thenReturn(locationGateway);
        when(catalog.<Campaign, Integer>gatewayFor(Campaign.class)).thenReturn(campaignGateway);
        when(locationGateway.getById(LOCATION_ID)).thenReturn(location);
        when(campaignGateway.getById(CAMPAIGN_ID)).thenReturn(campaign);
        when(catalog.<MapLayer, Integer>gatewayFor(MapLayer.class)).thenReturn(layerGateway);
        when(layerGateway.getById(LAYER_ID)).thenReturn(layer);
        doThrow(new NotFoundException("Stockwerk", OTHER_IMAGE_ID)).when(floorCheck).requireFloor(OTHER_IMAGE_ID);
        doThrow(new NotFoundException("Karten-Stockwerk", OTHER_IMAGE_ID)).when(drawnFloorCheck).requireDrawnFloor(OTHER_IMAGE_ID);
        when(zoneGateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    private MapZone saved() {
        final ArgumentCaptor<MapZone> captor = ArgumentCaptor.forClass(MapZone.class);
        verify(zoneGateway).save(captor.capture());
        return captor.getValue();
    }

    @Test
    void aZoneLiesOnExactlyOneMap() {
        interactor.create(new MapScope.World(CAMPAIGN_ID), new MapZoneRequest(" Nordreich ", "blue", null, TRIANGLE));

        final MapZone zone = saved();
        assertSame(campaign, zone.getCampaign());
        assertNull(zone.getLocation());
        assertNull(zone.getImageId());
        assertEquals("Nordreich", zone.getName());
        assertEquals(MapZoneInteractor.DEFAULT_OPACITY, zone.getOpacity());
        assertEquals(TRIANGLE, zone.getPoints());
    }

    @Test
    void aZoneCanLieOnALayer() {
        interactor.create(new MapScope.World(CAMPAIGN_ID), new MapZoneRequest("Nordreich", "blue", null, TRIANGLE, LAYER_ID));

        assertSame(layer, saved().getLayer());
    }

    @Test
    void aZoneOnAFloorNeedsAnInteriorImage() {
        interactor.create(new MapScope.Floor(FLOOR_ID), new MapZoneRequest("Lager", "green", HALF, TRIANGLE));

        assertEquals(FLOOR_ID, saved().getImageId());
        assertThrows(NotFoundException.class, () -> interactor.create(new MapScope.Floor(OTHER_IMAGE_ID),
                new MapZoneRequest("Lager", "green", HALF, TRIANGLE)));
    }

    @Test
    void aZoneOnTheDrawnFloorNeedsALiveMapOfTheUser() {
        interactor.create(new MapScope.DrawnFloor(FLOOR_ID), new MapZoneRequest("Lager", "green", HALF, TRIANGLE));

        assertEquals(FLOOR_ID, saved().getDrawnMapId());
        assertThrows(NotFoundException.class, () -> interactor.create(new MapScope.DrawnFloor(OTHER_IMAGE_ID),
                new MapZoneRequest("Lager", "green", HALF, TRIANGLE)));
    }

    @Test
    void invalidZonesAreRefused() {
        final MapScope place = new MapScope.Place(LOCATION_ID);
        final List<ZonePoint> twoPoints = TRIANGLE.subList(0, 2);
        final List<ZonePoint> outside = List.of(new ZonePoint(0.1, 0.1), new ZonePoint(1.2, 0.1), new ZonePoint(HALF, HALF));
        final List<ZonePoint> withGap = new ArrayList<>(Arrays.asList(TRIANGLE.get(0), null, TRIANGLE.get(2)));
        final List<ZonePoint> tooMany = java.util.Collections.nCopies(MapZoneInteractor.MAX_POINTS + 1, TRIANGLE.get(0));

        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest(" ", "red", null, TRIANGLE)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", null, null, TRIANGLE)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", "#fff", null, TRIANGLE)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", "red", 0.01, TRIANGLE)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", "red", 1.5, TRIANGLE)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", "red", null, twoPoints)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", "red", null, outside)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", "red", null, withGap)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", "red", null, tooMany)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(place, new MapZoneRequest("A", "red", null, null)));
        verify(zoneGateway, never()).save(any());
    }

    @Test
    void listChecksTheMapFirst() {
        final MapZone zone = new MapZone();
        when(zoneGateway.findOn(new MapScope.Place(LOCATION_ID))).thenReturn(List.of(zone));

        assertEquals(List.of(zone), interactor.list(new MapScope.Place(LOCATION_ID)));
        verify(locationGateway).getById(LOCATION_ID);
        assertThrows(NotFoundException.class, () -> interactor.list(new MapScope.Floor(OTHER_IMAGE_ID)));
    }
}
