package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldRemovalListener;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldContents;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldPart;

/** The images of a deleted world go with it, files included: world map, place maps, shop interiors, clan crests. */
public class GalleryWorldRemoval implements WorldRemovalListener {

    private final GalleryInteractor gallery;

    public GalleryWorldRemoval(GalleryInteractor gallery) {
        this.gallery = gallery;
    }

    @Override
    public void worldRemoved(WorldContents contents) {
        gallery.deleteAllOf(ImageSubject.WORLD_MAP, contents.worldId());
        contents.ids(WorldPart.PLACE).forEach(placeId -> gallery.deleteAllOf(ImageSubject.LOCATION_MAP, placeId));
        contents.ids(WorldPart.SHOP).forEach(shopId -> gallery.deleteAllOf(ImageSubject.SHOP_INTERIOR, shopId));
        contents.ids(WorldPart.CLAN).forEach(clanId -> gallery.deleteAllOf(ImageSubject.CLAN_CREST, clanId));
    }
}
