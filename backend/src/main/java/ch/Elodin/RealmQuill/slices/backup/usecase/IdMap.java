package ch.Elodin.RealmQuill.slices.backup.usecase;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Old key (archive) to new key (database) per table, filled during an import. */
final class IdMap {

    private final Map<String, Map<Long, Object>> newKeys = new HashMap<>();

    void put(String table, Object oldKey, Object newKey) {
        if (oldKey != null && newKey != null) {
            newKeys.computeIfAbsent(table, name -> new HashMap<>()).put(asLong(oldKey), newKey);
        }
    }

    Optional<Object> find(String table, Object oldKey) {
        return Optional.ofNullable(newKeys.getOrDefault(table, Map.of()).get(asLong(oldKey)));
    }

    // Keys are numbers; JSON gives Integer or Long depending on the size.
    private static Long asLong(Object key) {
        if (key instanceof Number number) {
            return number.longValue();
        }
        throw new IllegalArgumentException("Schlüssel ist keine Zahl: " + key);
    }
}
