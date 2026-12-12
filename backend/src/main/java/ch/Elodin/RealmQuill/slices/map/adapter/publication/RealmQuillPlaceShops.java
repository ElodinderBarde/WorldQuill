package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.map.usecase.PlaceShops;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopTypeOption;
import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementRuleInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeCatalog;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.NameRequest;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopInteractor;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;

import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Shops through the shop slice; shop types and generated names through the settlement slice (the same names as the
 * rule test run: unique in the world).
 */
public class RealmQuillPlaceShops implements PlaceShops {

    private final ShopInteractor shopInteractor;
    private final ShopTypeCatalog shopTypeCatalog;
    private final SettlementRuleInteractor settlement;
    private final EntityGatewayCatalog gatewayCatalog;

    public RealmQuillPlaceShops(ShopInteractor shopInteractor, ShopTypeCatalog shopTypeCatalog,
                                SettlementRuleInteractor settlement, EntityGatewayCatalog gatewayCatalog) {
        this.shopInteractor = shopInteractor;
        this.shopTypeCatalog = shopTypeCatalog;
        this.settlement = settlement;
        this.gatewayCatalog = gatewayCatalog;
    }

    @Override
    public List<ShopTypeOption> shopTypes() {
        return shopTypeCatalog.shopTypes().stream()
                .map(type -> new ShopTypeOption(type.id(), type.name(), type.positions().stream()
                        .map(position -> new StaffPosition(Math.toIntExact(position.id()), position.name()))
                        .toList()))
                .toList();
    }

    @Override
    public Optional<String> name(int shopId) {
        return shopInteractor.findById(shopId).map(Shop::getName);
    }

    @Override
    public String newName(long shopTypeId, Long worldId, Set<String> reserved) {
        return settlement.generateName(new NameRequest(worldId, shopTypeId, List.copyOf(reserved))).name();
    }

    @Override
    public int create(long placeId, Long worldId, long shopTypeId, String name) {
        final ShopDTO request = new ShopDTO();
        request.setName(name);
        request.setShopTypeId(Math.toIntExact(shopTypeId));
        request.setLocationId(Math.toIntExact(placeId));
        final Shop shop = shopInteractor.create(request);
        if (worldId != null) {
            // The shop list of a world filters by the campaign of the shop.
            gatewayCatalog.<Campaign, Integer>gatewayFor(Campaign.class).findById(Math.toIntExact(worldId)).ifPresent(shop::setCampaign);
        }
        return shop.getShopId();
    }
}
