package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.DayPlace;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/** Households of the publication tests: NPC ids from 1000, family names "Muster1", "Muster2", ... */
class InMemoryHouseholds implements Households {

    private static final int FIRST_NPC_ID = 1000;

    final List<Resident> unhousedStaff = new ArrayList<>();
    final List<HouseholdOrder> orders = new ArrayList<>();
    final Map<Integer, Map<TimeOfDay, DayPlace>> days = new HashMap<>();
    final Map<Integer, Integer> regulars = new HashMap<>();
    final Map<Integer, Integer> homeMarkers = new HashMap<>();
    final Map<Integer, Integer> travellerLodgings = new HashMap<>();
    private int nextNpcId = FIRST_NPC_ID;

    /** A hired employee of the shop (called by the staff fake). */
    void hire(int shopId) {
        unhousedStaff.add(new Resident(nextNpcId++, shopId));
    }

    int inhabitants() {
        return orders.stream().mapToInt(order -> order.relatives().size() + 1).sum();
    }

    @Override
    public List<Resident> staffWithoutHome(Collection<Integer> shopIds) {
        return unhousedStaff.stream().filter(resident -> shopIds.contains(resident.shopId())).toList();
    }

    @Override
    public SettledHousehold settle(HouseholdOrder order, Long worldId, long placeId, String note) {
        orders.add(order);
        final int head = order.headNpcId() != null ? order.headNpcId() : nextNpcId++;
        unhousedStaff.removeIf(resident -> resident.npcId() == head);
        final List<Integer> relatives = IntStream.range(0, order.relatives().size()).mapToObj(index -> nextNpcId++).toList();
        return new SettledHousehold("Muster" + orders.size(), Stream.concat(Stream.of(head), relatives.stream()).toList());
    }

    @Override
    public void moveIn(List<Integer> npcIds, int homeMarkerId) {
        npcIds.forEach(id -> homeMarkers.put(id, homeMarkerId));
    }

    @Override
    public int travellersIn(Collection<Integer> shopIds) {
        return (int) travellerLodgings.values().stream().filter(shopIds::contains).count();
    }

    @Override
    public List<Integer> newTravellers(List<Integer> lodgingShopIds, Long worldId, long placeId, String note) {
        return lodgingShopIds.stream().map(shop -> {
            final int id = nextNpcId++;
            travellerLodgings.put(id, shop);
            return id;
        }).toList();
    }

    @Override
    public void planDay(int npcId, long placeId, Map<TimeOfDay, DayPlace> places) {
        days.put(npcId, places);
    }

    @Override
    public void becomeRegular(int npcId, int shopId) {
        regulars.putIfAbsent(npcId, shopId);
    }
}
