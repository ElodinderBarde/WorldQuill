package ch.Elodin.RealmQuill.slices.catalog.usecase.model;

import java.util.List;
import java.util.Set;

/** Entries of a catalog that the user may see, with the ids that he has hidden. */
public record CatalogListing<T>(List<T> entries, Set<Integer> hiddenIds) {

    public CatalogListing {
        entries = List.copyOf(entries);
        hiddenIds = Set.copyOf(hiddenIds);
    }

    public boolean isHidden(int entryId) {
        return hiddenIds.contains(entryId);
    }
}
