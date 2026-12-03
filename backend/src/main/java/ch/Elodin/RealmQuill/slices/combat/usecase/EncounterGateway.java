package ch.Elodin.RealmQuill.slices.combat.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.combat.entity.Encounter;

import java.util.List;

public interface EncounterGateway extends EntityGateway<Encounter, Integer> {

    /** Encounters of the current user, sorted by name. */
    List<Encounter> findAllSorted();
}
