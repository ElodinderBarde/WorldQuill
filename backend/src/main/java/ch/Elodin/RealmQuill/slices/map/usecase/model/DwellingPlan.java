package ch.Elodin.RealmQuill.slices.map.usecase.model;

import java.util.List;

/** Plan of one dwelling: empty, or a head with these relatives (no relative: the head lives alone). */
public record DwellingPlan(boolean inhabited, List<HouseholdRole> relatives) {

    public static final DwellingPlan EMPTY = new DwellingPlan(false, List.of());

    public DwellingPlan {
        relatives = List.copyOf(relatives);
    }

    public static DwellingPlan household(List<HouseholdRole> relatives) {
        return new DwellingPlan(true, relatives);
    }

    public int size() {
        return inhabited ? relatives.size() + 1 : 0;
    }
}
