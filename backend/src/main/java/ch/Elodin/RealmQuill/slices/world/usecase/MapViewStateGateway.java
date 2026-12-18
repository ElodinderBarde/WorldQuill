package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.MapViewState;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import java.util.Optional;

/** Hidden state of the current user on one map. */
public interface MapViewStateGateway {

    Optional<MapViewState> findOn(MapScope scope);

    MapViewState save(MapViewState state);
}
