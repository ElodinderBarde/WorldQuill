package ch.Elodin.RealmQuill.slices.shop.entity;

import ch.Elodin.RealmQuill.slices.item.entity.Item;

import java.util.List;
import java.util.Locale;

/**
 * Stock of a kind of shop: lines of item type and rarity with a quantity (resource shop/stock-presets.json).
 * shopTypes: keys of the shop types (ShopTypeKey) that get this stock when a published map creates a shop.
 */
public record StockPreset(String key, String label, List<String> shopTypes, List<Line> items) {

    public StockPreset {
        shopTypes = shopTypes == null ? List.of() : List.copyOf(shopTypes);
        items = items == null ? List.of() : List.copyOf(items);
    }

    /** rarity null: any rarity. */
    public record Line(String itemType, String rarity, int quantity) {

        public boolean matches(Item item) {
            return same(itemType, item.getItemType()) && (rarity == null || same(rarity, item.getRarity()));
        }

        private static boolean same(String wanted, String actual) {
            return wanted == null || (actual != null && wanted.toLowerCase(Locale.ROOT).equals(actual.toLowerCase(Locale.ROOT)));
        }
    }

    public boolean fitsShopType(String shopTypeName) {
        return shopTypes.contains(ShopTypeKey.of(shopTypeName));
    }
}
