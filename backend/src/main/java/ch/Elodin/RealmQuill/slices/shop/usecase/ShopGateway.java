package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;

import java.util.List;

public interface ShopGateway extends EntityGateway<Shop, Integer> {

    List<Shop> findByCampaignId(int campaignId);

    List<Shop> findByLocationId(int locationId);
}
