package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapZone;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import java.util.List;

public interface MapZoneGateway extends EntityGateway<MapZone, Integer> {

    /** Zones of one map, oldest first (the newest is drawn on top). */
    List<MapZone> findOn(MapScope scope);
}
