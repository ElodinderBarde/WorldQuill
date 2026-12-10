package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.map.usecase.PlaceMarkers;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MarkerDraft;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import java.util.Optional;

/** Markers of the place map through the world slice; creating and removing use its interactor (checks, notes). */
public class WorldPlaceMarkers implements PlaceMarkers {

    private final MapMarkerInteractor interactor;
    private final MapMarkerGateway gateway;
    private final EntityGatewayCatalog gatewayCatalog;

    public WorldPlaceMarkers(MapMarkerInteractor interactor, MapMarkerGateway gateway, EntityGatewayCatalog gatewayCatalog) {
        this.interactor = interactor;
        this.gateway = gateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    @Override
    public int create(long placeId, MarkerDraft marker) {
        final MapMarkerRequest request = new MapMarkerRequest(marker.x(), marker.y(), marker.label(), marker.flag(),
                marker.shopId(), null);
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
}
