package ch.Elodin.RealmQuill.slices.npc.usecase.model.response;

import ch.Elodin.RealmQuill.slices.npc.entity.DayActivity;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

/** One time of day of the daily routine; place, target (shop or marker), position and activity are null without an entry. */
public record NpcDayLocationDTO(TimeOfDay timeOfDay, Integer locationId, String locationName,
                                Integer shopId, String shopName, Integer markerId, String markerLabel, String position,
                                DayActivity activity) {
}
