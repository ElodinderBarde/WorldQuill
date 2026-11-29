package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;

import java.util.List;

public interface MapMarkerGateway extends EntityGateway<MapMarker, Integer> {

    /** Markers of the map of a location, oldest first. */
    List<MapMarker> findByLocationId(int locationId);
}
