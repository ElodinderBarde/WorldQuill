package ch.Elodin.RealmQuill.core.usecase.lookup;

/** Entry of a shared list for the admin page: the entry, its creator and whether it is hidden for the others. */
public record SharedListAdminEntryDTO<T>(T entry, Long createdBy, String createdByName, boolean hidden) {
}
