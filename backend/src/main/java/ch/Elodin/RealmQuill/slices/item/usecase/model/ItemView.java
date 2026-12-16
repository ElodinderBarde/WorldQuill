package ch.Elodin.RealmQuill.slices.item.usecase.model;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.entity.ItemOrigin;

/**
 * Everything of one user that changes how a catalog item looks for him: own prices, own names, rarities and notes,
 * and his id for the origin (own item or homebrew of another user).
 *
 * @param viewerId id of the user; null = unknown, then the item has no origin
 */
public record ItemView(ItemPrices prices, ItemCustoms customs, Long viewerId) {

    /** Only the own prices: name and rarity of the catalog, no note, no origin (shop lists). */
    public static ItemView pricesOnly(ItemPrices prices) {
        return new ItemView(prices, ItemCustoms.NONE, null);
    }

    public ItemOrigin originOf(Item item) {
        return viewerId == null ? null : item.originFor(viewerId);
    }
}
