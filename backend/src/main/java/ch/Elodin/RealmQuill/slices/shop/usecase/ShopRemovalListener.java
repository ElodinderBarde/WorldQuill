package ch.Elodin.RealmQuill.slices.shop.usecase;

/**
 * Other slices clean up their data before a shop is deleted (for example the interior images of the gallery).
 * The shop slice does not know these slices, so the dependency stays one-way.
 */
public interface ShopRemovalListener {

    void beforeShopRemoved(int shopId);
}
