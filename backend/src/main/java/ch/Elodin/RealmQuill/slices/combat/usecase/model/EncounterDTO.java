package ch.Elodin.RealmQuill.slices.combat.usecase.model;

import ch.Elodin.RealmQuill.slices.combat.entity.EncounterWave;

import java.util.List;

public record EncounterDTO(int id, String name, Integer categoryId, String categoryName, Integer questId,
                           String questName, List<EncounterWave> waves) {
}
