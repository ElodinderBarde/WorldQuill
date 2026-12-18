package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopCountsDTO;

import java.util.Collection;
import java.util.List;

public interface ShopGateway extends EntityGateway<Shop, Integer> {

    List<Shop> findByCampaignId(int campaignId);

    List<Shop> findByLocationId(int locationId);

    /** The shops of the current user among the given ids. */
    List<Shop> findOwn(Collection<Integer> shopIds);

    /** Staff, customers and stock of every shop of the current user, in one query. */
    List<ShopCountsDTO> countStaffAndStock();
}
