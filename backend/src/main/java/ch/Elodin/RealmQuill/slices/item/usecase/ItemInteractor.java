package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ItemInteractor {

    private final ItemGateway itemGateway;

    public ItemInteractor(ItemGateway itemGateway) {
        this.itemGateway = itemGateway;
    }

    public List<String> getAllResources() {
        return itemGateway.findDistinctSourceBooks();
    }

    public List<Item> getAll() {
        return itemGateway.findAll();
    }

    public Item create(ItemDTO request) {
        final Item item = new Item();
        item.setItemName(request.getName());
        item.setPrice(request.getPrice());
        item.setItemType(request.getItemType());
        item.setRarity(request.getRarity());
        item.setSourceBook(request.getSourceBook());
        item.setPage1(request.getPage1());
        item.setPage2(request.getPage2());
        item.setPage3(request.getPage3());
        item.setAttunement(request.getAttunement());
        item.setDescription(request.getDescription());
        return itemGateway.save(item);
    }

    public List<String> getAllRarities() {
        return itemGateway.findAll().stream().map(Item::getRarity).distinct().toList();
    }

    public List<String> getAllTypes() {
        return itemGateway.findAll().stream().map(Item::getItemType).distinct().toList();
    }
}
