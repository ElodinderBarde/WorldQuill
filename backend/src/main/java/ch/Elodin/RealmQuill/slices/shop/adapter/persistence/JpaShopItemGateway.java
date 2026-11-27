package ch.Elodin.RealmQuill.slices.shop.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopItem;
import ch.Elodin.RealmQuill.slices.shop.framework.persistence.ShopItemRepository;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopItemGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaShopItemGateway extends JpaEntityGateway<ShopItem, Integer> implements ShopItemGateway {

    private final ShopItemRepository repository;

    public JpaShopItemGateway(ShopItemRepository repository) {
        super(repository, ShopItem.class);
        this.repository = repository;
    }

    @Override
    public List<ShopItem> findByShopId(int shopId) {
        return repository.findByShopId(shopId);
    }
}
