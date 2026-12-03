package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import java.util.List;

public interface MapMarkerGateway extends EntityGateway<MapMarker, Integer> {

    /** Markers of one map, oldest first. */
    List<MapMarker> findOn(MapScope scope);
}
