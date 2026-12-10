package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.entity.SharedListEntry;
import ch.Elodin.RealmQuill.core.usecase.lookup.SharedListVisibility;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Lastname;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway.NameKey;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Context of one generator call: the lookup tables, each loaded once (also when a family needs many NPCs),
 * and the name pairs that are taken, so that no two NPCs of one user get the same first and last name.
 */
final class LookupCandidates {

    private final EntityGatewayCatalog catalog;
    private final SharedListVisibility visibility;
    private final Map<Class<?>, List<?>> loadedTables = new HashMap<>();
    private final Set<NameKey> takenNames;

    LookupCandidates(EntityGatewayCatalog catalog, SharedListVisibility visibility, Set<NameKey> takenNames) {
        this.catalog = catalog;
        this.visibility = visibility;
        this.takenNames = new HashSet<>(takenNames);
    }

    boolean isFree(Firstname firstname, Lastname lastname) {
        return !takenNames.contains(new NameKey(firstname.getId(), lastname.getId()));
    }

    void reserve(Firstname firstname, Lastname lastname) {
        takenNames.add(new NameKey(firstname.getId(), lastname.getId()));
    }

    @SuppressWarnings("unchecked")
    <T> List<T> all(Class<T> type) {
        return (List<T>) loadedTables.computeIfAbsent(type, key -> visibleEntries(type));
    }

    /** Entries of a shared list that the admin hid for this user are no candidates. */
    private <T> List<T> visibleEntries(Class<T> type) {
        final List<T> entries = catalog.<T, Object>gatewayFor(type).findAll();
        if (!SharedListEntry.class.isAssignableFrom(type)) {
            return entries;
        }
        final Set<Integer> hidden = visibility.hiddenForCurrentUser(type.getSimpleName());
        return hidden.isEmpty() ? entries
                : entries.stream().filter(entry -> !hidden.contains(((SharedListEntry) entry).getId())).toList();
    }

    /** Entry chosen by the user. An id that does not exist is an input error (400). */
    <T> Optional<T> chosen(Class<T> type, Integer id) {
        if (id == null) {
            return Optional.empty();
        }
        return Optional.of(catalog.<T, Integer>findById(type, id).orElseThrow(
                () -> new IllegalArgumentException(type.getSimpleName() + " nicht gefunden: " + id)));
    }
}
