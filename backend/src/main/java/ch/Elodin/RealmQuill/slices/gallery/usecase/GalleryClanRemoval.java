package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanRemovalListener;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;

/** The crest of a deleted clan goes with it, file included. */
public class GalleryClanRemoval implements ClanRemovalListener {

    private final GalleryInteractor gallery;

    public GalleryClanRemoval(GalleryInteractor gallery) {
        this.gallery = gallery;
    }

    @Override
    public void beforeClanRemoved(Clan clan) {
        gallery.deleteAllOf(ImageSubject.CLAN_CREST, clan.getId());
    }
}
