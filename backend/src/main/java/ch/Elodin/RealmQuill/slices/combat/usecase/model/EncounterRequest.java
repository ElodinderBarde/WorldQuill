package ch.Elodin.RealmQuill.slices.combat.usecase.model;

import ch.Elodin.RealmQuill.slices.combat.entity.EncounterWave;

import java.util.List;

/** Encounter: name 1 ... 80 characters; category and quest optional; 1 ... 10 waves with 1 ... 20 groups each. */
public record EncounterRequest(String name, Integer categoryId, Integer questId, List<EncounterWave> waves) {
}
