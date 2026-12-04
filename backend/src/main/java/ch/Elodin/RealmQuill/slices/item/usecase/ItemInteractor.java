package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.usecase.HiddenCatalogInteractor;
import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ItemInteractor {

    private final ItemGateway itemGateway;
    private final SourceAccessInteractor sourceAccess;
    private final HiddenCatalogInteractor hiddenCatalog;

    public ItemInteractor(ItemGateway itemGateway, SourceAccessInteractor sourceAccess,
                          HiddenCatalogInteractor hiddenCatalog) {
        this.itemGateway = itemGateway;
        this.sourceAccess = sourceAccess;
        this.hiddenCatalog = hiddenCatalog;
    }

    /** Source books of the catalog that the current user may see. */
    public List<String> getAllResources() {
        return itemGateway.findDistinctSourceBooks().stream().filter(sourceAccess::mayRead).toList();
    }

    /**
     * Catalog without the items of source books the current user may not see (own items stay) and without the
     * items that he has hidden. For the pickers (inventory, shop).
     */
    public List<Item> getAll() {
        return hiddenCatalog.shown(CatalogKind.ITEM, visible(), Item::getId);
    }

    /** All visible items with the hidden ids, for the board. */
    public CatalogListing<Item> getCatalog() {
        return hiddenCatalog.listing(CatalogKind.ITEM, visible());
    }

    /** Hides the item for the current user or shows it again. */
    public Item setHidden(int id, boolean hidden) {
        final Item item = itemGateway.getById(id);
        if (!sourceAccess.mayRead(item.getSourceBook())) {
            throw new NotFoundException("Item", id);
        }
        hiddenCatalog.setHidden(CatalogKind.ITEM, id, hidden);
        return item;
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

    // The filter values include hidden items: the board shows them again on request.

    public List<String> getAllRarities() {
        return visible().stream().map(Item::getRarity).distinct().toList();
    }

    public List<String> getAllTypes() {
        return visible().stream().map(Item::getItemType).distinct().toList();
    }

    private List<Item> visible() {
        return sourceAccess.visible(itemGateway.findAll(), Item::getSourceBook);
    }
}
