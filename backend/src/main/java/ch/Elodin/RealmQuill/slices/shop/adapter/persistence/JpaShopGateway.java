package ch.Elodin.RealmQuill.slices.shop.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.framework.persistence.ShopRepository;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopGateway;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopCountsDTO;

import org.springframework.stereotype.Component;

import java.util.Collection;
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

    @Override
    public List<Shop> findOwn(Collection<Integer> shopIds) {
        return repository.findAllById(shopIds);
    }

    @Override
    public List<ShopCountsDTO> countStaffAndStock() {
        return repository.countStaffAndStock().stream().map(JpaShopGateway::toCounts).toList();
    }

    /** Row of ShopRepository.countStaffAndStock: shop id, employees, customers, item entries, item quantity. */
    static ShopCountsDTO toCounts(Object[] row) {
        return new ShopCountsDTO(number(row[0]).intValue(), number(row[1]).longValue(), number(row[2]).longValue(),
                number(row[3]).longValue(), number(row[4]).longValue());
    }

    private static Number number(Object value) {
        return value instanceof Number number ? number : 0;
    }
}
