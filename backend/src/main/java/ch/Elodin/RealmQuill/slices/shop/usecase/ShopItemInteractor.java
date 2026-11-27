package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopItem;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopItemDTO;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ShopItemInteractor {

    private final ShopItemGateway shopItemGateway;
    private final ShopGateway shopGateway;
    private final ItemGateway itemGateway;

    public ShopItemInteractor(ShopItemGateway shopItemGateway, ShopGateway shopGateway, ItemGateway itemGateway) {
        this.shopItemGateway = shopItemGateway;
        this.shopGateway = shopGateway;
        this.itemGateway = itemGateway;
    }

    public List<ShopItem> getItemsByShopId(Integer shopId) {
        return shopItemGateway.findByShopId(shopId);
    }

    public void updateQuantity(Integer shopItemId, Integer quantity) {
        shopItemGateway.modify(shopItemId, shopItem -> shopItem.setQuantity(quantity));
    }

    public List<ShopItem> addItemsToShop(List<ShopItemDTO> itemsToAdd) {
        return itemsToAdd.stream().map(this::addItemToShop).toList();
    }

    private ShopItem addItemToShop(ShopItemDTO request) {
        final ShopItem shopItem = new ShopItem();
        shopItem.setShop(shopGateway.getById(request.getShopId()));
        shopItem.setItem(itemGateway.getById(request.getItemId()));
        shopItem.setQuantity(request.getQuantity());
        return shopItemGateway.save(shopItem);
    }
}
