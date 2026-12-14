package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.map.usecase.PlaceMarkers;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MarkerDraft;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.usecase.MapLayerGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import java.util.Optional;

/** Markers of the place map through the world slice; creating and removing use its interactor (checks, notes). */
public class WorldPlaceMarkers implements PlaceMarkers {

    private final MapMarkerInteractor interactor;
    private final MapMarkerGateway gateway;
    /** Layer of the published dwellings (one per user, like every layer). */
    static final String HOUSEHOLD_LAYER = "Wohnhäuser";

    private final EntityGatewayCatalog gatewayCatalog;
    private final MapLayerGateway layers;

    public WorldPlaceMarkers(MapMarkerInteractor interactor, MapMarkerGateway gateway, EntityGatewayCatalog gatewayCatalog,
                             MapLayerGateway layers) {
        this.interactor = interactor;
        this.gateway = gateway;
        this.gatewayCatalog = gatewayCatalog;
        this.layers = layers;
    }

    @Override
    public int create(long placeId, MarkerDraft marker) {
        final MapMarkerRequest request = new MapMarkerRequest(marker.x(), marker.y(), marker.label(), marker.flag(),
                marker.shopId(), null, null, null, null, null, marker.layerId());
        return interactor.create(new MapScope.Place(Math.toIntExact(placeId)), request).getId();
    }

    @Override
    public boolean move(int markerId, MarkerDraft marker) {
        final Optional<MapMarker> existing = gateway.findById(markerId);
        existing.ifPresent(found -> {
            found.setX(marker.x());
            found.setY(marker.y());
            found.setFlag(marker.flag());
            if (found.getShop() == null && marker.shopId() != null) {
                gatewayCatalog.<Shop, Integer>gatewayFor(Shop.class).findById(marker.shopId()).ifPresent(found::setShop);
            }
            gateway.save(found);
        });
        return existing.isPresent();
    }

    @Override
    public void delete(int markerId) {
        if (gateway.findById(markerId).isPresent()) {
            interactor.delete(markerId);
        }
    }

    /** An existing layer of this name stays as the user set it; a new one is hidden by default. */
    @Override
    public int householdLayer() {
        return layers.findByName(HOUSEHOLD_LAYER).map(MapLayer::getId).orElseGet(() -> {
            final MapLayer layer = new MapLayer();
            layer.setName(HOUSEHOLD_LAYER);
            layer.setHiddenByDefault(true);
            return layers.save(layer).getId();
        });
    }
}
