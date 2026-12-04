package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;

import java.util.List;
import java.util.Optional;

public interface MapLayerGateway extends EntityGateway<MapLayer, Integer> {

    /** Layers of the current user, sorted by name. */
    List<MapLayer> findAllSorted();

    Optional<MapLayer> findByName(String name);
}
