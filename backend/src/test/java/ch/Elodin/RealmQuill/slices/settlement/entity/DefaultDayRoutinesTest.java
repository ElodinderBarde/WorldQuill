package ch.Elodin.RealmQuill.slices.settlement.entity;

import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DefaultDayRoutinesTest {

    private final DefaultDayRoutines defaults = new DefaultDayRoutines();

    @Test
    void aTavernWelcomesGuestsInTheEveningAndGivesLodging() {
        final DayRoutineRule tavern = defaults.forShopType("Taverne");

        assertThat(tavern.guestTimes()).contains(TimeOfDay.EVENING, TimeOfDay.NIGHT);
        assertThat(tavern.workTimes()).contains(TimeOfDay.EVENING);
    }

    @Test
    void theTownHallHasNoGuestsInTheEvening() {
        final DayRoutineRule townHall = defaults.forShopType("Rathaus");

        assertThat(townHall.guestTimes()).doesNotContain(TimeOfDay.EVENING, TimeOfDay.NIGHT);
        assertThat(townHall.workTimes()).containsExactlyInAnyOrder(TimeOfDay.MORNING, TimeOfDay.NOON);
    }

    @Test
    void umlautsAndCaseDoNotMatter() {
        assertThat(defaults.forShopType("BÄCKEREI")).isEqualTo(defaults.forShopType("Baeckerei"));
        assertThat(defaults.forShopType("Bäckerei").guestTimes()).contains(TimeOfDay.MORNING);
    }

    @Test
    void anUnknownShopTypeIsAWorkshop() {
        final DayRoutineRule workshop = defaults.forShopType("Seilerei");

        assertThat(workshop.workTimes()).containsExactlyInAnyOrder(TimeOfDay.MORNING, TimeOfDay.NOON);
        assertThat(workshop.guestTimes()).containsExactly(TimeOfDay.NOON);
    }
}
