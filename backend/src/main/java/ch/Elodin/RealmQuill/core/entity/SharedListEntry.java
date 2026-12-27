package ch.Elodin.RealmQuill.core.entity;

/** Entry of a list that all users share and fill (names, looks, talking styles ...). */
public interface SharedListEntry {

    int getId();

    /**
     * Comparison key (see ListEntryKey): a new entry with the key of an existing one is not created again.
     * Empty when the entry has no text.
     */
    String listEntryKey();
}
