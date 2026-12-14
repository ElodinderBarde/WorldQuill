package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import java.util.List;

/** Row of the list "Tagesablauf": the rule of one shop type; custom false = default of the code. */
public record DayRoutineDTO(long shopTypeId, String shopTypeName, List<TimeOfDay> workTimes, List<TimeOfDay> guestTimes,
                            int guestWeight, boolean custom) {
}
