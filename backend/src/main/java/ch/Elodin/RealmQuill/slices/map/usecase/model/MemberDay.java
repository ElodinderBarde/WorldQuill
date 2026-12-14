package ch.Elodin.RealmQuill.slices.map.usecase.model;

import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import java.util.Map;
import java.util.Optional;

/** Day of one NPC: a place per time of day (a time without place has no entry) and the shop it visits most. */
public record MemberDay(Map<TimeOfDay, DayPlace> places, Optional<Integer> favouriteShopId) {

    public MemberDay {
        places = Map.copyOf(places);
    }
}
