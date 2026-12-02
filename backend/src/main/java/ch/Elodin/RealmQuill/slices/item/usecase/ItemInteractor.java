package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ItemInteractor {

    private final ItemGateway itemGateway;
    private final SourceAccessInteractor sourceAccess;

    public ItemInteractor(ItemGateway itemGateway, SourceAccessInteractor sourceAccess) {
        this.itemGateway = itemGateway;
        this.sourceAccess = sourceAccess;
    }

    /** Source books of the catalog that the current user may see. */
    public List<String> getAllResources() {
        return itemGateway.findDistinctSourceBooks().stream().filter(sourceAccess::mayRead).toList();
    }

    /** Catalog without the items of source books the current user may not see; own items (homebrew) stay. */
    public List<Item> getAll() {
        return sourceAccess.visible(itemGateway.findAll(), Item::getSourceBook);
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
        return getAll().stream().map(Item::getRarity).distinct().toList();
    }

    public List<String> getAllTypes() {
        return getAll().stream().map(Item::getItemType).distinct().toList();
    }
}
