package ch.Elodin.RealmQuill.slices.gallery.entity;

/** What an image shows. A single subject has at most one image: a new upload replaces the old one. */
public enum ImageSubject {
    MONSTER(false),
    SHOP_INTERIOR(false),
    CLAN_CREST(true),
    LOCATION_MAP(true),
    /** World map of a world (campaign); subjectId = campaign id. */
    WORLD_MAP(true);

    private final boolean single;

    ImageSubject(boolean single) {
        this.single = single;
    }

    public boolean isSingle() {
        return single;
    }
}
