package ch.Elodin.RealmQuill.slices.item.entity;

/** Where a catalog item comes from, seen by one user. Filter of the item board. */
public enum ItemOrigin {
    /** Official rules (SRD). */
    OFFICIAL,
    /** Source book, or an item without known creator (created before the creator was stored). */
    BOOK,
    /** Created by the viewing user. */
    OWN,
    /** Homebrew of another user. */
    OTHERS
}
