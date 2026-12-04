package ch.Elodin.RealmQuill.slices.item.adapter.mapper;

import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ItemMapper {

    public ItemDTO toDTO(Item item) {
        return withHidden(item, false);
    }

    public ItemDTO withHidden(Item item, boolean hidden) {
        return new ItemDTO(item.getId(), item.getItemName(), item.getPrice(),
                item.getItemType(), item.getRarity(), item.getSourceBook(),
                item.getPage1(), item.getPage2(), item.getPage3(),
                item.getAttunement(), item.getDescription(), hidden);
    }

    /** Board list: every item with the mark whether the current user has hidden it. */
    public List<ItemDTO> toDTOs(CatalogListing<Item> listing) {
        return listing.entries().stream().map(item -> withHidden(item, listing.isHidden(item.getId()))).toList();
    }

    public List<ItemDTO> toDTOs(List<Item> items) {
        return items.stream().map(this::toDTO).toList();
    }
}
