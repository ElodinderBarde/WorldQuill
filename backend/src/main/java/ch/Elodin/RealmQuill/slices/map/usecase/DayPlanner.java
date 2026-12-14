package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.DayPlace;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MemberDay;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopRoutine;
import ch.Elodin.RealmQuill.slices.npc.entity.DayActivity;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.random.RandomGenerator;

/**
 * Day of the NPCs of a published place, from the day routines of its shops: staff works in its shop at the work times
 * of the shop type. Otherwise an NPC goes out with a certain chance to a shop open for guests (attraction weighted),
 * else it is at home (morning, evening, night) or somewhere in the place (noon). At night everybody is at home.
 * Travellers stay in a shop that gives lodging.
 */
public class DayPlanner {

    // Share of the NPCs without work at that time who go out as guests.
    private static final Map<TimeOfDay, Double> OUT_SHARE = Map.of(
            TimeOfDay.MORNING, 0.2, TimeOfDay.NOON, 0.4, TimeOfDay.EVENING, 0.5, TimeOfDay.NIGHT, 0.0);
    private static final Set<TimeOfDay> AT_HOME_WITHOUT_PLAN = Set.of(TimeOfDay.MORNING, TimeOfDay.EVENING, TimeOfDay.NIGHT);
    /** Shop whose shop type has no rule (deleted type): work in the day, no guests. */
    private static final ShopRoutine UNKNOWN = new ShopRoutine(Set.of(TimeOfDay.MORNING, TimeOfDay.NOON), Set.of(), 0);

    private final RandomGenerator random;
    private final Map<Integer, ShopRoutine> routineByShop;
    private final List<Integer> shopIds;

    public DayPlanner(RandomGenerator random, Map<Integer, ShopRoutine> routineByShop) {
        this.random = random;
        this.routineByShop = Map.copyOf(routineByShop);
        // Sorted: the same random numbers give the same choice.
        this.shopIds = routineByShop.keySet().stream().sorted().toList();
    }

    /**
     * workShopId: shop of an employee or null; homeMarkerId: marker of the dwelling or null (no home: no entry at
     * night, the place instead of home in the day). The favourite shop is the guest shop of the evening, else of the day.
     */
    public MemberDay forResident(Integer workShopId, Integer homeMarkerId) {
        final Map<TimeOfDay, DayPlace> places = new EnumMap<>(TimeOfDay.class);
        Optional<Integer> favourite = Optional.empty();
        for (final TimeOfDay time : TimeOfDay.values()) {
            final Optional<DayPlace> place = placeOf(time, workShopId, homeMarkerId);
            place.ifPresent(found -> places.put(time, found));
            final Optional<Integer> guestShop = place.filter(found -> found.activity() == DayActivity.GUEST).map(DayPlace::shopId);
            if (guestShop.isPresent() && (favourite.isEmpty() || time == TimeOfDay.EVENING)) {
                favourite = guestShop;
            }
        }
        return new MemberDay(places, favourite);
    }

    /** A traveller: in the place in the morning, at noon out or in its lodging, from the evening in its lodging. */
    public MemberDay forTraveller(int lodgingShopId) {
        final DayPlace lodging = DayPlace.inShop(DayActivity.GUEST, lodgingShopId);
        final DayPlace noon = guestShop(TimeOfDay.NOON, null).map(shop -> DayPlace.inShop(DayActivity.GUEST, shop)).orElse(lodging);
        return new MemberDay(Map.of(TimeOfDay.MORNING, DayPlace.roaming(), TimeOfDay.NOON, noon,
                TimeOfDay.EVENING, lodging, TimeOfDay.NIGHT, lodging), Optional.of(lodgingShopId));
    }

    /** Shops that give lodging (guests at night), sorted by id. */
    public List<Integer> lodgings() {
        return shopIds.stream().filter(shop -> routineByShop.get(shop).givesLodging()).toList();
    }

    private Optional<DayPlace> placeOf(TimeOfDay time, Integer workShopId, Integer homeMarkerId) {
        if (workShopId != null && routineByShop.getOrDefault(workShopId, UNKNOWN).workTimes().contains(time)) {
            return Optional.of(DayPlace.inShop(DayActivity.WORK, workShopId));
        }
        if (random.nextDouble() < OUT_SHARE.get(time)) {
            final Optional<Integer> shop = guestShop(time, workShopId);
            if (shop.isPresent()) {
                return Optional.of(DayPlace.inShop(DayActivity.GUEST, shop.get()));
            }
        }
        if (homeMarkerId != null && AT_HOME_WITHOUT_PLAN.contains(time)) {
            return Optional.of(DayPlace.atHome(homeMarkerId));
        }
        return time == TimeOfDay.NIGHT ? Optional.empty() : Optional.of(DayPlace.roaming());
    }

    /** Weighted by attraction among the shops open for guests at that time; never the own workplace. */
    private Optional<Integer> guestShop(TimeOfDay time, Integer workShopId) {
        final List<Integer> open = shopIds.stream()
                .filter(shop -> !shop.equals(workShopId) && routineByShop.get(shop).welcomesGuestsAt(time))
                .toList();
        final int total = open.stream().mapToInt(shop -> routineByShop.get(shop).guestWeight()).sum();
        if (total <= 0) {
            return Optional.empty();
        }
        int pick = random.nextInt(total);
        for (final Integer shop : open) {
            pick -= routineByShop.get(shop).guestWeight();
            if (pick < 0) {
                return Optional.of(shop);
            }
        }
        return Optional.empty();
    }
}
