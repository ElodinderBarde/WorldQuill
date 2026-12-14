package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.DayPlace;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MemberDay;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopRoutine;
import ch.Elodin.RealmQuill.slices.npc.entity.DayActivity;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

class DayPlannerTest {

    private static final long SEED = 3L;
    private static final int TAVERN = 1;
    private static final int TOWN_HALL = 2;
    private static final int SMITHY = 3;
    private static final int HOME = 50;
    private static final int RESIDENTS = 200;

    private final DayPlanner planner = new DayPlanner(new Random(SEED), Map.of(
            TAVERN, new ShopRoutine(Set.of(TimeOfDay.NOON, TimeOfDay.EVENING), Set.of(TimeOfDay.NOON, TimeOfDay.EVENING, TimeOfDay.NIGHT), 8),
            TOWN_HALL, new ShopRoutine(Set.of(TimeOfDay.MORNING, TimeOfDay.NOON), Set.of(TimeOfDay.MORNING), 1),
            SMITHY, new ShopRoutine(Set.of(TimeOfDay.MORNING, TimeOfDay.NOON), Set.of(TimeOfDay.NOON), 1)));

    @Test
    void staffWorksAtTheWorkTimesOfItsShop() {
        final MemberDay smith = planner.forResident(SMITHY, HOME);

        assertThat(smith.places().get(TimeOfDay.MORNING)).isEqualTo(DayPlace.inShop(DayActivity.WORK, SMITHY));
        assertThat(smith.places().get(TimeOfDay.NOON)).isEqualTo(DayPlace.inShop(DayActivity.WORK, SMITHY));
        assertThat(smith.places().get(TimeOfDay.NIGHT)).isEqualTo(DayPlace.atHome(HOME));
    }

    @Test
    void inTheEveningGuestsGoToTheTavernNeverToTheTownHall() {
        final List<MemberDay> residents = IntStream.range(0, RESIDENTS).mapToObj(index -> planner.forResident(null, HOME)).toList();

        final List<DayPlace> evenings = residents.stream().map(day -> day.places().get(TimeOfDay.EVENING)).toList();
        assertThat(evenings).contains(DayPlace.inShop(DayActivity.GUEST, TAVERN), DayPlace.atHome(HOME));
        assertThat(evenings).doesNotContain(DayPlace.inShop(DayActivity.GUEST, TOWN_HALL));
        assertThat(residents).allMatch(day -> DayPlace.atHome(HOME).equals(day.places().get(TimeOfDay.NIGHT)));
    }

    @Test
    void theEveningShopIsTheFavourite() {
        final MemberDay evening = IntStream.range(0, RESIDENTS).mapToObj(index -> planner.forResident(null, HOME))
                .filter(day -> DayPlace.inShop(DayActivity.GUEST, TAVERN).equals(day.places().get(TimeOfDay.EVENING)))
                .findFirst().orElseThrow();

        assertThat(evening.favouriteShopId()).contains(TAVERN);
    }

    @Test
    void withoutHomeTheNightHasNoEntry() {
        assertThat(planner.forResident(SMITHY, null).places()).doesNotContainKey(TimeOfDay.NIGHT);
    }

    @Test
    void aTravellerSleepsInItsLodging() {
        final MemberDay traveller = planner.forTraveller(TAVERN);

        assertThat(traveller.places().get(TimeOfDay.NIGHT)).isEqualTo(DayPlace.inShop(DayActivity.GUEST, TAVERN));
        assertThat(traveller.places().get(TimeOfDay.EVENING)).isEqualTo(DayPlace.inShop(DayActivity.GUEST, TAVERN));
        assertThat(traveller.favouriteShopId()).contains(TAVERN);
    }

    @Test
    void onlyShopsWithGuestsAtNightGiveLodging() {
        assertThat(planner.lodgings()).containsExactly(TAVERN);
    }
}
