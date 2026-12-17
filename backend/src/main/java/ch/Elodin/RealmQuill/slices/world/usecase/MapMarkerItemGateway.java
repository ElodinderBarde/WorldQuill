package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarkerItem;

import java.util.List;

public interface MapMarkerItemGateway extends EntityGateway<MapMarkerItem, Integer> {

    /** Items at the marker, in the order they were added. */
    List<MapMarkerItem> findByMarker(int markerId);

    /** Markers that hold the item, in the order they were added. */
    List<MapMarkerItem> findByItem(int itemId);
}
