package ch.Elodin.RealmQuill.core.usecase.lookup;

/** Creator of a shared list entry (null: unknown, entry from before V63) and whether the admin hid it. */
public record SharedListEntryInfo(Long createdBy, String createdByName, boolean hidden) {

    public static final SharedListEntryInfo UNKNOWN = new SharedListEntryInfo(null, null, false);
}
