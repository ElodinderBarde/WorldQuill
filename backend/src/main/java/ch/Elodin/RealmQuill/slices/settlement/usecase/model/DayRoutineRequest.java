package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import java.util.List;

/** Body of PUT /api/settlement-rules/day-routines/{shopTypeId}. Missing times: none; guestWeight 0 ... 10. */
public record DayRoutineRequest(List<TimeOfDay> workTimes, List<TimeOfDay> guestTimes, Integer guestWeight) {
}
