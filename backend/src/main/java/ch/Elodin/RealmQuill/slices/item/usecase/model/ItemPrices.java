package ch.Elodin.RealmQuill.slices.item.usecase.model;

import ch.Elodin.RealmQuill.slices.item.entity.Item;

import java.util.Map;

/**
 * Prices of the catalog for one user: his own price where he set one, else the catalog price.
 *
 * @param own item id to own price in copper pieces
 */
public record ItemPrices(Map<Integer, Integer> own) {

    /** No own prices: every item has its catalog price. */
    public static final ItemPrices CATALOG_ONLY = new ItemPrices(Map.of());

    public ItemPrices {
        own = Map.copyOf(own);
    }

    /** Price in copper pieces for this user; null = no price. */
    public Integer of(Item item) {
        final Integer ownPrice = own.get(item.getId());
        return ownPrice != null ? ownPrice : item.getPriceCopper();
    }

    public boolean isOwn(Item item) {
        return own.containsKey(item.getId());
    }
}
