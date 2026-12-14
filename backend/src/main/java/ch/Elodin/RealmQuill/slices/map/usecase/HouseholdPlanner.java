package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.DwellingPlan;
import ch.Elodin.RealmQuill.slices.map.usecase.model.HouseholdRole;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.random.RandomGenerator;
import java.util.stream.IntStream;

/**
 * Spreads the inhabitants over the dwellings: one household per dwelling, mixed sizes (singles, couples, families,
 * families with grandparents). With fewer inhabitants than dwellings some dwellings stay empty, spread over the map.
 */
public class HouseholdPlanner {

    static final int MAX_HOUSEHOLD_SIZE = 8;
    private static final double SINGLE_PARENT_SHARE = 0.3;
    private static final double GRANDPARENT_SHARE = 0.3;
    private static final int GRANDPARENT_MIN_SIZE = 4;
    private static final int TWO_GRANDPARENTS_MIN_SIZE = 6;
    private static final int HEAD_AND_PARTNER = 2;

    private final RandomGenerator random;

    public HouseholdPlanner(RandomGenerator random) {
        this.random = random;
    }

    /** One plan per dwelling. Inhabitants above dwellings * MAX_HOUSEHOLD_SIZE get no place. */
    public List<DwellingPlan> plan(int dwellings, int inhabitants) {
        final int households = Math.max(0, Math.min(dwellings, inhabitants));
        final int[] sizes = IntStream.generate(() -> 1).limit(households).toArray();
        int remaining = Math.min(inhabitants - households, households * (MAX_HOUSEHOLD_SIZE - 1));
        // Random households grow by one: the sizes vary around the average instead of being all equal.
        while (remaining > 0) {
            final int index = random.nextInt(households);
            if (sizes[index] < MAX_HOUSEHOLD_SIZE) {
                ++sizes[index];
                --remaining;
            }
        }
        final List<DwellingPlan> plans = new ArrayList<>(IntStream.of(sizes).mapToObj(size -> DwellingPlan.household(relatives(size))).toList());
        plans.addAll(Collections.nCopies(Math.max(0, dwellings - households), DwellingPlan.EMPTY));
        Collections.shuffle(plans, random);
        return plans;
    }

    private List<HouseholdRole> relatives(int size) {
        if (size == 1) {
            return List.of();
        }
        if (size == HEAD_AND_PARTNER) {
            return List.of(random.nextDouble() < SINGLE_PARENT_SHARE ? HouseholdRole.CHILD : HouseholdRole.PARTNER);
        }
        final int grandparents = grandparents(size);
        final List<HouseholdRole> roles = new ArrayList<>();
        roles.add(HouseholdRole.PARTNER);
        roles.addAll(Collections.nCopies(size - HEAD_AND_PARTNER - grandparents, HouseholdRole.CHILD));
        roles.addAll(Collections.nCopies(grandparents, HouseholdRole.PARENT));
        return roles;
    }

    private int grandparents(int size) {
        if (size < GRANDPARENT_MIN_SIZE || random.nextDouble() >= GRANDPARENT_SHARE) {
            return 0;
        }
        return size >= TWO_GRANDPARENTS_MIN_SIZE && random.nextDouble() < GRANDPARENT_SHARE ? 2 : 1;
    }
}
