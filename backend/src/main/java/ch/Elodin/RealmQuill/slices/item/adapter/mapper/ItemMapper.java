package ch.Elodin.RealmQuill.slices.item.adapter.mapper;

import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.entity.ItemOrigin;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemCustoms;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemPrices;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemView;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;

import org.springframework.stereotype.Component;

import java.util.List;

/** Item to DTO as the current user sees it (ItemView: own prices, own names and rarities, note, origin). */
@Component
public class ItemMapper {

    /** Only the own prices: catalog name and rarity (shop lists). */
    public ItemDTO toDTO(Item item, ItemPrices prices) {
        return toDTO(item, ItemView.pricesOnly(prices));
    }

    public ItemDTO toDTO(Item item, ItemView view) {
        return withHidden(item, false, view);
    }

    public ItemDTO withHidden(Item item, boolean hidden, ItemView view) {
        final ItemPrices prices = view.prices();
        final ItemCustoms customs = view.customs();
        final ItemOrigin origin = view.originOf(item);
        final ItemDTO dto = new ItemDTO();
        dto.setId(item.getId());
        dto.setName(customs.nameOf(item));
        dto.setCatalogName(item.getItemName());
        dto.setOwnName(customs.hasOwnName(item));
        dto.setPriceCopper(prices.of(item));
        dto.setCatalogPriceCopper(item.getPriceCopper());
        dto.setOwnPrice(prices.isOwn(item));
        dto.setItemType(item.getItemType());
        dto.setRarity(customs.rarityOf(item));
        dto.setCatalogRarity(item.getRarity());
        dto.setOwnRarity(customs.hasOwnRarity(item));
        dto.setNote(customs.noteOf(item));
        dto.setOrigin(origin == null ? null : origin.name());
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
    public List<ItemDTO> toDTOs(CatalogListing<Item> listing, ItemView view) {
        return listing.entries().stream()
                .map(item -> withHidden(item, listing.isHidden(item.getId()), view)).toList();
    }

    public List<ItemDTO> toDTOs(List<Item> items, ItemView view) {
        return items.stream().map(item -> toDTO(item, view)).toList();
    }
}
