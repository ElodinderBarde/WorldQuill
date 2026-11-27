package ch.Elodin.RealmQuill.slices.shop.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.framework.persistence.ShopRepository;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaShopGateway extends JpaEntityGateway<Shop, Integer> implements ShopGateway {

    private final ShopRepository repository;

    public JpaShopGateway(ShopRepository repository) {
        super(repository, Shop.class);
        this.repository = repository;
    }

    @Override
    public List<Shop> findByCampaignId(int campaignId) {
        return repository.findByCampaignId(campaignId);
    }

    @Override
    public List<Shop> findByLocationId(int locationId) {
        return repository.findByLocationId(locationId);
    }
}
