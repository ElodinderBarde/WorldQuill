package ch.Elodin.RealmQuill.slices.map.usecase;

import java.util.random.RandomGenerator;

/** Ports for the inhabitants of a published map: dwelling stamps, households, day routines, random choices. */
public record InhabitantPorts(DwellingAssets dwellings, Households households, DayRoutineRules routines, RandomGenerator random) {
}
