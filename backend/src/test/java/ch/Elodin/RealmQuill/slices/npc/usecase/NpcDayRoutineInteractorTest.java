package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.DayActivity;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.NpcDayLocation;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcDayLocationRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcDayLocationDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class NpcDayRoutineInteractorTest {

    private static final int NPC_ID = 7;
    private static final int LOCATION_ID = 5;
    private static final int OTHER_LOCATION_ID = 6;
    private static final int WORLD_ID = 1;
    private static final int OTHER_WORLD_ID = 2;
    private static final int SHOP_ID = 30;
    private static final int SHOP_WITHOUT_PLACE_ID = 31;
    private static final int MARKER_ID = 40;
    private static final int WORLD_MAP_MARKER_ID = 41;

    private final NpcDayLocationGateway gateway = mock(NpcDayLocationGateway.class);
    private final NpcGateway npcGateway = mock(NpcGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    private final NpcDayRoutineInteractor interactor = new NpcDayRoutineInteractor(gateway, npcGateway, catalog);
    private final List<NpcDayLocation> stored = new ArrayList<>();
    private Npc npc;

    @BeforeEach
    void setUp() {
        npc = new Npc();
        npc.setNpc_ID(NPC_ID);
        npc.setCampaign(world(WORLD_ID));
        when(npcGateway.getById(NPC_ID)).thenReturn(npc);
        when(gateway.findByNpc(NPC_ID)).thenReturn(stored);
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(catalog.<Location, Integer>findById(Location.class, LOCATION_ID)).thenReturn(Optional.of(location(LOCATION_ID, WORLD_ID)));
        when(catalog.<Location, Integer>findById(Location.class, OTHER_LOCATION_ID))
                .thenReturn(Optional.of(location(OTHER_LOCATION_ID, OTHER_WORLD_ID)));
        when(catalog.<Shop, Integer>findById(Shop.class, SHOP_ID)).thenReturn(Optional.of(shop(SHOP_ID, location(LOCATION_ID, WORLD_ID))));
        when(catalog.<Shop, Integer>findById(Shop.class, SHOP_WITHOUT_PLACE_ID)).thenReturn(Optional.of(shop(SHOP_WITHOUT_PLACE_ID, null)));
        when(catalog.<MapMarker, Integer>findById(MapMarker.class, MARKER_ID))
                .thenReturn(Optional.of(marker(MARKER_ID, location(LOCATION_ID, WORLD_ID))));
        when(catalog.<MapMarker, Integer>findById(MapMarker.class, WORLD_MAP_MARKER_ID)).thenReturn(Optional.of(marker(WORLD_MAP_MARKER_ID, null)));
    }

    @Test
    void aShopGivesThePlace() {
        final NpcDayLocationDTO saved = interactor.set(NPC_ID, TimeOfDay.MORNING, new NpcDayLocationRequest(null, SHOP_ID, null, "hinter der Theke"));

        assertEquals(SHOP_ID, saved.shopId());
        assertEquals("Shop " + SHOP_ID, saved.shopName());
        assertEquals(LOCATION_ID, saved.locationId());
        assertNull(saved.markerId());
    }

    @Test
    void aShopWithoutPlaceKeepsTheChosenPlace() {
        final NpcDayLocationDTO saved = interactor.set(NPC_ID, TimeOfDay.NOON, new NpcDayLocationRequest(LOCATION_ID, SHOP_WITHOUT_PLACE_ID, null, null));

        assertEquals(SHOP_WITHOUT_PLACE_ID, saved.shopId());
        assertEquals(LOCATION_ID, saved.locationId());
    }

    @Test
    void aMarkerGivesThePlaceAndItsLabel() {
        final NpcDayLocationDTO saved = interactor.set(NPC_ID, TimeOfDay.EVENING, new NpcDayLocationRequest(null, null, MARKER_ID, null));

        assertEquals(MARKER_ID, saved.markerId());
        assertEquals("Kirche", saved.markerLabel());
        assertEquals(LOCATION_ID, saved.locationId());
    }

    @Test
    void aNewTargetReplacesTheOldOne() {
        final NpcDayLocation evening = entry(TimeOfDay.EVENING, null);
        stored.add(evening);
        interactor.set(NPC_ID, TimeOfDay.EVENING, new NpcDayLocationRequest(null, SHOP_ID, null, null));

        interactor.set(NPC_ID, TimeOfDay.EVENING, new NpcDayLocationRequest(null, null, MARKER_ID, null));

        assertNull(evening.getShop());
        assertEquals(MARKER_ID, evening.getMarker().getId());
    }

    @Test
    void wrongTargetsAreRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> interactor.set(NPC_ID, TimeOfDay.MORNING, new NpcDayLocationRequest(null, SHOP_ID, MARKER_ID, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.set(NPC_ID, TimeOfDay.MORNING, new NpcDayLocationRequest(OTHER_LOCATION_ID, SHOP_ID, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.set(NPC_ID, TimeOfDay.MORNING, new NpcDayLocationRequest(OTHER_LOCATION_ID, null, MARKER_ID, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.set(NPC_ID, TimeOfDay.MORNING, new NpcDayLocationRequest(null, null, WORLD_MAP_MARKER_ID, null)));
        verify(gateway, never()).save(any());
    }

    @Test
    void routineHasAllTimesOfDayInOrder_emptyWithoutEntry() {
        stored.add(entry(TimeOfDay.EVENING, "an der Theke"));

        final List<NpcDayLocationDTO> routine = interactor.routine(NPC_ID);

        assertEquals(List.of(TimeOfDay.values()), routine.stream().map(NpcDayLocationDTO::timeOfDay).toList());
        assertNull(routine.get(0).position());
        assertEquals("an der Theke", routine.get(2).position());
    }

    @Test
    void setCreatesEntryWithPlaceAndTrimmedPosition() {
        final NpcDayLocationDTO saved = interactor.set(NPC_ID, TimeOfDay.NIGHT, new NpcDayLocationRequest(LOCATION_ID, "  im Keller "));

        assertEquals(LOCATION_ID, saved.locationId());
        assertEquals("im Keller", saved.position());
        assertEquals("Ort " + LOCATION_ID, saved.locationName());
    }

    @Test
    void setChangesTheExistingEntryOfTheTime() {
        final NpcDayLocation evening = entry(TimeOfDay.EVENING, "alt");
        stored.add(evening);

        interactor.set(NPC_ID, TimeOfDay.EVENING, new NpcDayLocationRequest(null, "neu"));

        assertEquals("neu", evening.getPosition());
        verify(gateway).save(evening);
    }

    @Test
    void emptyRequestRemovesTheEntry() {
        final NpcDayLocation noon = entry(TimeOfDay.NOON, "Markt");
        stored.add(noon);

        final NpcDayLocationDTO result = interactor.set(NPC_ID, TimeOfDay.NOON, new NpcDayLocationRequest(null, " "));

        verify(gateway).delete(noon);
        verify(gateway, never()).save(any());
        assertNull(result.position());
    }

    @Test
    void activityIsSavedWithTheShop() {
        final NpcDayLocationDTO saved = interactor.set(NPC_ID, TimeOfDay.MORNING,
                new NpcDayLocationRequest(null, SHOP_ID, null, null, DayActivity.WORK));

        assertEquals(DayActivity.WORK, saved.activity());
    }

    @Test
    void activityAloneKeepsTheEntry() {
        final NpcDayLocationDTO saved = interactor.set(NPC_ID, TimeOfDay.NIGHT,
                new NpcDayLocationRequest(null, null, null, null, DayActivity.ROAMING));

        assertEquals(DayActivity.ROAMING, saved.activity());
        verify(gateway).save(any());
    }

    @Test
    void placeOfAnotherWorldAndTooLongPositionAreRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> interactor.set(NPC_ID, TimeOfDay.MORNING, new NpcDayLocationRequest(OTHER_LOCATION_ID, null)));
        final String tooLong = "x".repeat(NpcDayRoutineInteractor.MAX_POSITION_LENGTH + 1);
        assertThrows(IllegalArgumentException.class,
                () -> interactor.set(NPC_ID, TimeOfDay.MORNING, new NpcDayLocationRequest(null, tooLong)));
    }

    private NpcDayLocation entry(TimeOfDay time, String position) {
        final NpcDayLocation entry = new NpcDayLocation();
        entry.setNpc(npc);
        entry.setTimeOfDay(time);
        entry.setPosition(position);
        return entry;
    }

    private static Campaign world(int id) {
        final Campaign campaign = new Campaign();
        campaign.setId(id);
        return campaign;
    }

    private static Shop shop(int id, Location place) {
        final Shop shop = new Shop();
        shop.setShopId(id);
        shop.setName("Shop " + id);
        shop.setLocation(place);
        return shop;
    }

    private static MapMarker marker(int id, Location place) {
        final MapMarker marker = new MapMarker();
        marker.setId(id);
        marker.setLabel("Kirche");
        marker.setLocation(place);
        return marker;
    }

    private static Location location(int id, int worldId) {
        final Location location = new Location();
        location.setId(id);
        location.setCampaign(world(worldId));
        return location;
    }
}
