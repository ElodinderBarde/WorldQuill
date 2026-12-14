package ch.Elodin.RealmQuill.slices.map.usecase.model;

import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import java.util.Set;

/**
 * Day routine of a shop (list "Tagesablauf" of the settlement rules): when its staff works there and when guests come.
 * guestWeight: attraction among the shops open for guests at the same time. Guests at night: the shop gives lodging.
 */
public record ShopRoutine(Set<TimeOfDay> workTimes, Set<TimeOfDay> guestTimes, int guestWeight) {

    public ShopRoutine {
        workTimes = Set.copyOf(workTimes);
        guestTimes = Set.copyOf(guestTimes);
    }

    public boolean welcomesGuestsAt(TimeOfDay time) {
        return guestWeight > 0 && guestTimes.contains(time);
    }

    public boolean givesLodging() {
        return welcomesGuestsAt(TimeOfDay.NIGHT);
    }
}
