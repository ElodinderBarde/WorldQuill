package ch.Elodin.RealmQuill.slices.shop.adapter.mapper;

import ch.Elodin.RealmQuill.slices.item.adapter.mapper.ItemMapper;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemPrices;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopItem;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopItemDTO;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ShopItemMapper {

    private final ItemMapper itemMapper;

    public ShopItemMapper(ItemMapper itemMapper) {
        this.itemMapper = itemMapper;
    }

    /** prices: own prices of the current user, so that the shop shows the same price as the catalog. */
    public ShopItemDTO toDTO(ShopItem shopItem, ItemPrices prices) {
        final ShopItemDTO dto = new ShopItemDTO();
        dto.setShopItemId(shopItem.getId());
        dto.setShopId(shopItem.getShop().getShopId());
        dto.setItemId(shopItem.getItem().getId());
        dto.setQuantity(shopItem.getQuantity());
        dto.setSpecialPrice(shopItem.getSpecialPrice());
        dto.setDiscount(shopItem.getDiscount());
        dto.setItem(itemMapper.toDTO(shopItem.getItem(), prices));
        return dto;
    }

    public List<ShopItemDTO> toDTOList(List<ShopItem> shopItems, ItemPrices prices) {
        return shopItems.stream().map(shopItem -> toDTO(shopItem, prices)).toList();
    }
}
