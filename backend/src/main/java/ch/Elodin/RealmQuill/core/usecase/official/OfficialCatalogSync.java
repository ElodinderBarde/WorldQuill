package ch.Elodin.RealmQuill.core.usecase.official;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Brings a table to the state of an official rules file: new entry = new row, changed hash = updated row,
 * missing entry = {@link OfficialCatalog#retire}. Unchanged rows are not written, so a restart costs only one read.
 */
public class OfficialCatalogSync {

    public <T, E> SyncResult synchronize(List<OfficialEntry<T>> entries, OfficialCatalog<T, E> catalog) {
        final Map<String, E> stored = catalog.stored().stream()
                .collect(Collectors.toMap(catalog::keyOf, Function.identity()));
        int created = 0;
        int updated = 0;
        for (final OfficialEntry<T> entry : entries) {
            final E existing = stored.remove(entry.key());
            if (existing != null && entry.contentHash().equals(catalog.hashOf(existing))) {
                continue;
            }
            final E entity = existing == null ? catalog.create() : existing;
            catalog.write(entry, entity);
            if (existing == null) {
                ++created;
            } else {
                ++updated;
            }
        }
        stored.values().forEach(catalog::retire);
        return new SyncResult(created, updated, stored.size());
    }

    /** Counts of one run, for the log. */
    public record SyncResult(int created, int updated, int retired) {
    }
}
