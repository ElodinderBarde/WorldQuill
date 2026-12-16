package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialTwinFilter;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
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
    private final CurrentUserGateway currentUser;
    private final OfficialTwinFilter twins = new OfficialTwinFilter();

    public ItemInteractor(ItemGateway itemGateway, SourceAccessInteractor sourceAccess,
                          HiddenCatalogInteractor hiddenCatalog, CurrentUserGateway currentUser) {
        this.itemGateway = itemGateway;
        this.sourceAccess = sourceAccess;
        this.hiddenCatalog = hiddenCatalog;
        this.currentUser = currentUser;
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
        final Item item = getReadable(id);
        hiddenCatalog.setHidden(CatalogKind.ITEM, id, hidden);
        return item;
    }

    /** The item, if the current user may see its source book; an item of a closed book does not exist for him. */
    public Item getReadable(int id) {
        final Item item = itemGateway.getById(id);
        if (!sourceAccess.mayRead(item.getSourceBook())) {
            throw new NotFoundException("Item", id);
        }
        return item;
    }

    /** New catalog item; priceCopper of the request is the catalog price. */
    public Item create(ItemDTO request) {
        if (OfficialRules.isOfficial(request.getSourceBook())) {
            throw new IllegalArgumentException("Die Quelle " + OfficialRules.SOURCE_NAME + " ist für offizielle Einträge reserviert");
        }
        if (request.getPriceCopper() != null && request.getPriceCopper() < 0) {
            throw new IllegalArgumentException("Der Preis darf nicht negativ sein.");
        }
        final Item item = new Item();
        item.setItemName(request.getName());
        item.setPriceCopper(request.getPriceCopper());
        item.setItemType(request.getItemType());
        item.setRarity(request.getRarity());
        item.setSourceBook(request.getSourceBook());
        item.setPage1(request.getPage1());
        item.setPage2(request.getPage2());
        item.setPage3(request.getPage3());
        item.setAttunement(request.getAttunement());
        item.setDescription(request.getDescription());
        // The creator decides the origin in the board: own item for him, homebrew for the others.
        item.setCreatedBy(currentUser.currentUser().getId());
        return itemGateway.save(item);
    }

    // The filter values include hidden items: the board shows them again on request.

    public List<String> getAllRarities() {
        return visible().stream().map(Item::getRarity).distinct().toList();
    }

    public List<String> getAllTypes() {
        return visible().stream().map(Item::getItemType).distinct().toList();
    }

    // Items of a source book the user may not see do not exist for him, and an official item disappears behind its
    // visible book twin.
    private List<Item> visible() {
        return twins.withoutTwins(sourceAccess.visible(itemGateway.findAll(), Item::getSourceBook), Item::getId,
                sourceAccess.visible(itemGateway.findLinkedToOfficial(), Item::getSourceBook), Item::getOfficialRefId);
    }
}
