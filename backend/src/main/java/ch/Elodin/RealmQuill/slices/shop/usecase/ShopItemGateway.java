package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopItem;

import java.util.List;

public interface ShopItemGateway extends EntityGateway<ShopItem, Integer> {

    List<ShopItem> findByShopId(int shopId);
}
