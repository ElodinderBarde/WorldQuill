package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopRemovalListener;

/** The interior floors of a deleted shop go with it, files and floor markers included (GalleryImageRemovalListener). */
public class GalleryShopRemoval implements ShopRemovalListener {

    private final GalleryInteractor gallery;

    public GalleryShopRemoval(GalleryInteractor gallery) {
        this.gallery = gallery;
    }

    @Override
    public void beforeShopRemoved(int shopId) {
        gallery.deleteAllOf(ImageSubject.SHOP_INTERIOR, shopId);
    }
}
