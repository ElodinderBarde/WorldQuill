package ch.Elodin.RealmQuill.slices.item.adapter.mapper;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ItemMapper {

    public ItemDTO toDTO(Item item) {
        return new ItemDTO(item.getId(), item.getItemName(), item.getPrice(),
                item.getItemType(), item.getRarity(), item.getSourceBook(),
                item.getPage1(), item.getPage2(), item.getPage3(),
                item.getAttunement(), item.getDescription());
    }

    public List<ItemDTO> toDTOs(List<Item> items) {
        return items.stream().map(this::toDTO).toList();
    }
}
