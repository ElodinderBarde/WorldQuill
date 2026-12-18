package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;
import ch.Elodin.RealmQuill.slices.world.entity.MapScoped;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import org.springframework.stereotype.Component;

/**
 * Checks and assigns the map and the layer of markers and zones. A map must belong to the current user: the place and the world
 * through their owner column, the floor through the gallery (InteriorFloorCheck), the drawn floor through the Map Maker
 * (DrawnFloorCheck). Else NotFoundException.
 */
@Component
public class MapScopes {

    private final EntityGatewayCatalog gatewayCatalog;
    private final InteriorFloorCheck floorCheck;
    private final DrawnFloorCheck drawnFloorCheck;

    public MapScopes(EntityGatewayCatalog gatewayCatalog, InteriorFloorCheck floorCheck, DrawnFloorCheck drawnFloorCheck) {
        this.gatewayCatalog = gatewayCatalog;
        this.floorCheck = floorCheck;
        this.drawnFloorCheck = drawnFloorCheck;
    }

    public void requireVisible(MapScope scope) {
        switch (scope) {
            case MapScope.Place place -> location(place.locationId());
            case MapScope.World world -> campaign(world.campaignId());
            case MapScope.Floor floor -> floorCheck.requireFloor(floor.imageId());
            case MapScope.DrawnFloor drawnFloor -> drawnFloorCheck.requireDrawnFloor(drawnFloor.drawnMapId());
        }
    }

    /** Puts the target on the map of the scope; the other two map columns stay empty. */
    public void assign(MapScope scope, MapScoped target) {
        target.setLocation(null);
        target.setCampaign(null);
        target.setImageId(null);
        target.setDrawnMapId(null);
        switch (scope) {
            case MapScope.Place place -> target.setLocation(location(place.locationId()));
            case MapScope.World world -> target.setCampaign(campaign(world.campaignId()));
            case MapScope.Floor floor -> {
                floorCheck.requireFloor(floor.imageId());
                target.setImageId(floor.imageId());
            }
            case MapScope.DrawnFloor drawnFloor -> {
                drawnFloorCheck.requireDrawnFloor(drawnFloor.drawnMapId());
                target.setDrawnMapId(drawnFloor.drawnMapId());
            }
        }
    }

    public Location location(int locationId) {
        return gatewayCatalog.<Location, Integer>gatewayFor(Location.class).getById(locationId);
    }

    /** Layer of a marker or zone; null: no layer. A layer of another user is not found (NotFoundException). */
    public MapLayer layer(Integer layerId) {
        return layerId == null ? null : gatewayCatalog.<MapLayer, Integer>gatewayFor(MapLayer.class).getById(layerId);
    }

    private Campaign campaign(int campaignId) {
        return gatewayCatalog.<Campaign, Integer>gatewayFor(Campaign.class).getById(campaignId);
    }
}
