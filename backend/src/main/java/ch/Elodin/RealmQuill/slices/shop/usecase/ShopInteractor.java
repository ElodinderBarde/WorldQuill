package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopType;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ShopInteractor {

    private final ShopGateway shopGateway;
    private final EntityGatewayCatalog gatewayCatalog;

    public ShopInteractor(ShopGateway shopGateway, EntityGatewayCatalog gatewayCatalog) {
        this.shopGateway = shopGateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    public List<Shop> getAll() {
        return shopGateway.findAll();
    }

    public Optional<Shop> findById(int id) {
        return shopGateway.findById(id);
    }

    public List<Shop> getByCampaign(int campaignId) {
        return shopGateway.findByCampaignId(campaignId);
    }

    public List<Shop> getByLocation(int locationId) {
        return shopGateway.findByLocationId(locationId);
    }

    public Shop updateNotes(int id, String notes) {
        return shopGateway.modify(id, shop -> shop.setNotes(notes));
    }

    /** Returns the deleted shop, or empty when it did not exist. */
    public Optional<Shop> delete(Integer id) {
        final Optional<Shop> shop = shopGateway.findById(id);
        shop.ifPresent(existing -> shopGateway.deleteById(id));
        return shop;
    }

    public Shop create(ShopDTO request) {
        final ShopType shopType = gatewayCatalog.<ShopType, Integer>gatewayFor(ShopType.class).getById(request.getShopTypeId());
        final Location location = gatewayCatalog.<Location, Integer>gatewayFor(Location.class).getById(request.getLocationId());
        final Shop shop = new Shop();
        shop.setShopId(request.getId());
        shop.setName(request.getName());
        shop.setNotes(request.getNotes());
        shop.setShopType(shopType);
        shop.setLocation(location);
        return shopGateway.save(shop);
    }
}
