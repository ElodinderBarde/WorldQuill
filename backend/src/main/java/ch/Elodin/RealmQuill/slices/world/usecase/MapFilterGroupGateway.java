package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapFilterGroup;

import java.util.List;
import java.util.Optional;

public interface MapFilterGroupGateway extends EntityGateway<MapFilterGroup, Integer> {

    /** Groups of the current user, sorted by name. */
    List<MapFilterGroup> findAllSorted();

    Optional<MapFilterGroup> findByName(String name);
}
