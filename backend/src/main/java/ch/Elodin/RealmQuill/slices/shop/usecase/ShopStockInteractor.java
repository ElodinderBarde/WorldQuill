package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopItem;
import ch.Elodin.RealmQuill.slices.shop.entity.StockPreset;

import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Stock of a new shop from the preset of its shop type (map publication, option "Sortiment"). */
@Service
public class ShopStockInteractor {

    private final StockPresetCatalog catalog;
    private final ShopGateway shopGateway;
    private final ShopItemGateway shopItemGateway;
    private final ItemGateway itemGateway;
    private final RandomSelector random;

    public ShopStockInteractor(StockPresetCatalog catalog, ShopGateway shopGateway, ShopItemGateway shopItemGateway,
                               ItemGateway itemGateway, RandomSelector random) {
        this.catalog = catalog;
        this.shopGateway = shopGateway;
        this.shopItemGateway = shopItemGateway;
        this.itemGateway = itemGateway;
        this.random = random;
    }

    public List<StockPreset> presets() {
        return catalog.presets();
    }

    public Optional<StockPreset> presetFor(String shopTypeName) {
        return catalog.presets().stream().filter(preset -> preset.fitsShopType(shopTypeName)).findFirst();
    }

    /**
     * Adds random items of the preset of the shop type to the shop. items: the item list to choose from (the caller
     * loads it once for many shops). Returns the number of added pieces; 0 without preset or fitting items.
     */
    public int stock(int shopId, String shopTypeName, List<Item> items) {
        final Optional<StockPreset> preset = presetFor(shopTypeName);
        if (preset.isEmpty()) {
            return 0;
        }
        final Map<Item, Integer> quantities = pick(preset.get(), items);
        final Shop shop = shopGateway.getById(shopId);
        quantities.forEach((item, quantity) -> {
            final ShopItem shopItem = new ShopItem();
            shopItem.setShop(shop);
            shopItem.setItem(item);
            shopItem.setQuantity(quantity);
            shopItemGateway.save(shopItem);
        });
        return quantities.values().stream().mapToInt(Integer::intValue).sum();
    }

    /** All items that a preset can choose from. */
    public List<Item> stockableItems() {
        return itemGateway.findAll();
    }

    Map<Item, Integer> pick(StockPreset preset, List<Item> items) {
        final Map<Item, Integer> quantities = new LinkedHashMap<>();
        preset.items().forEach(line -> {
            final List<Item> candidates = items.stream().filter(line::matches).toList();
            for (int count = 0; count < line.quantity(); ++count) {
                random.pickOne(candidates).ifPresent(item -> quantities.merge(item, 1, Integer::sum));
            }
        });
        return quantities;
    }
}
