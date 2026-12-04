package ch.Elodin.RealmQuill.slices.item.adapter.mapper;

import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemPrices;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;

import org.springframework.stereotype.Component;

import java.util.List;

/** Item to DTO with the prices of the current user (ItemPrices: own price or catalog price). */
@Component
public class ItemMapper {

    public ItemDTO toDTO(Item item, ItemPrices prices) {
        return withHidden(item, false, prices);
    }

    public ItemDTO withHidden(Item item, boolean hidden, ItemPrices prices) {
        final ItemDTO dto = new ItemDTO();
        dto.setId(item.getId());
        dto.setName(item.getItemName());
        dto.setPriceCopper(prices.of(item));
        dto.setCatalogPriceCopper(item.getPriceCopper());
        dto.setOwnPrice(prices.isOwn(item));
        dto.setItemType(item.getItemType());
        dto.setRarity(item.getRarity());
        dto.setSourceBook(item.getSourceBook());
        dto.setPage1(item.getPage1());
        dto.setPage2(item.getPage2());
        dto.setPage3(item.getPage3());
        dto.setAttunement(item.getAttunement());
        dto.setDescription(item.getDescription());
        dto.setNameEn(item.getNameEn());
        dto.setWeightKg(item.getWeightKg());
        dto.setDetails(item.getDetails());
        dto.setOfficialRefId(item.getOfficialRefId());
        dto.setHidden(hidden);
        return dto;
    }

    /** Board list: every item with the mark whether the current user has hidden it. */
    public List<ItemDTO> toDTOs(CatalogListing<Item> listing, ItemPrices prices) {
        return listing.entries().stream()
                .map(item -> withHidden(item, listing.isHidden(item.getId()), prices)).toList();
    }

    public List<ItemDTO> toDTOs(List<Item> items, ItemPrices prices) {
        return items.stream().map(item -> toDTO(item, prices)).toList();
    }
}
