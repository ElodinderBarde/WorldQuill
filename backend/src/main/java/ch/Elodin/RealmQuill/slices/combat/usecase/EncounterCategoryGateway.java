package ch.Elodin.RealmQuill.slices.combat.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterCategory;

import java.util.List;
import java.util.Optional;

public interface EncounterCategoryGateway extends EntityGateway<EncounterCategory, Integer> {

    /** Categories of the current user, sorted by name. */
    List<EncounterCategory> findAllSorted();

    Optional<EncounterCategory> findByName(String name);
}
