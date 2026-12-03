package ch.Elodin.RealmQuill.slices.npc.usecase.model.response;

import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

/** One time of day of the daily routine; locationId and position are null without an entry. */
public record NpcDayLocationDTO(TimeOfDay timeOfDay, Integer locationId, String locationName, String position) {
}
