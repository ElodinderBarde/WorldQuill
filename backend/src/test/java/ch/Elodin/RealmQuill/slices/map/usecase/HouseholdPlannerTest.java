package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.DwellingPlan;
import ch.Elodin.RealmQuill.slices.map.usecase.model.HouseholdRole;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Random;

import static org.assertj.core.api.Assertions.assertThat;

class HouseholdPlannerTest {

    private static final long SEED = 7L;

    private final HouseholdPlanner planner = new HouseholdPlanner(new Random(SEED));

    @Test
    void theHouseholdsHoldExactlyThePopulation() {
        final List<DwellingPlan> plans = planner.plan(20, 90);

        assertThat(plans).hasSize(20).allMatch(DwellingPlan::inhabited);
        assertThat(plans.stream().mapToInt(DwellingPlan::size).sum()).isEqualTo(90);
        assertThat(plans).allMatch(plan -> plan.size() <= HouseholdPlanner.MAX_HOUSEHOLD_SIZE);
    }

    @Test
    void theSizesAreMixed() {
        final List<Integer> sizes = planner.plan(40, 160).stream().map(DwellingPlan::size).distinct().toList();

        assertThat(sizes.size()).isGreaterThan(2);
    }

    @Test
    void fewerInhabitantsThanDwellingsLeaveDwellingsEmpty() {
        final List<DwellingPlan> plans = planner.plan(10, 4);

        assertThat(plans).hasSize(10);
        assertThat(plans).filteredOn(DwellingPlan::inhabited).hasSize(4).allMatch(plan -> plan.size() == 1);
    }

    @Test
    void aFullHouseHoldsAtMostTheMaximum() {
        final List<DwellingPlan> plans = planner.plan(2, 100);

        assertThat(plans).allMatch(plan -> plan.size() == HouseholdPlanner.MAX_HOUSEHOLD_SIZE);
    }

    @Test
    void largerHouseholdsHaveAPartnerAndChildren() {
        final List<DwellingPlan> large = planner.plan(30, 150).stream().filter(plan -> plan.size() >= 3).toList();

        assertThat(large).isNotEmpty().allMatch(plan -> plan.relatives().get(0) == HouseholdRole.PARTNER
                && plan.relatives().contains(HouseholdRole.CHILD));
    }

    @Test
    void noDwellingsNoPlans() {
        assertThat(planner.plan(0, 50)).isEmpty();
    }
}
