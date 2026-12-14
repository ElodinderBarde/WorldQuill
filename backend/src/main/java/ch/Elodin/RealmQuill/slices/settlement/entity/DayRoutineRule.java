package ch.Elodin.RealmQuill.slices.settlement.entity;

import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import java.util.Collections;
import java.util.EnumSet;
import java.util.Set;

/**
 * Day routine of a shop type: when its staff works there and when inhabitants visit it as guests.
 * guestWeight: attraction among the shops open for guests at the same time; 0 = no guests.
 * Guests at NIGHT: the shop gives lodging (travellers sleep there; inhabitants are at home at night).
 */
public record DayRoutineRule(Set<TimeOfDay> workTimes, Set<TimeOfDay> guestTimes, int guestWeight) {

    public static final int MAX_GUEST_WEIGHT = 10;

    public DayRoutineRule {
        workTimes = copyOf(workTimes);
        guestTimes = copyOf(guestTimes);
        if (guestWeight < 0 || guestWeight > MAX_GUEST_WEIGHT) {
            throw new IllegalArgumentException("Die Anziehung für Gäste liegt zwischen 0 und " + MAX_GUEST_WEIGHT + ".");
        }
    }

    private static Set<TimeOfDay> copyOf(Set<TimeOfDay> times) {
        return times == null || times.isEmpty() ? Set.of() : Collections.unmodifiableSet(EnumSet.copyOf(times));
    }
}
