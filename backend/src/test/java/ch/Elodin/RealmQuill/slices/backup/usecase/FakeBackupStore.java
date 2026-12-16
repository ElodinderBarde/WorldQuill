package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/** In-memory tables for the backup tests; keys count up from 1000 to tell new keys from old ones. */
class FakeBackupStore implements BackupStore {

    static final long FIRST_KEY = 1000;

    final Map<String, List<Map<String, Object>>> tables = new HashMap<>();
    final Map<String, Set<String>> required = new HashMap<>();
    private long nextKey = FIRST_KEY;

    void add(String table, Map<String, Object> row) {
        tables.computeIfAbsent(table, name -> new ArrayList<>()).add(new LinkedHashMap<>(row));
    }

    List<Map<String, Object>> rows(String table) {
        return tables.getOrDefault(table, List.of());
    }

    @Override
    public List<Map<String, Object>> ownedRows(BackupTable table, long ownerId) {
        return rows(table.name()).stream().filter(row -> Objects.equals(row.get(table.ownerColumn()), ownerId))
                .map(LinkedHashMap::new).map(row -> (Map<String, Object>) row).toList();
    }

    @Override
    public List<Map<String, Object>> rowsWhereIn(BackupTable table, String column, Collection<Object> values) {
        return rows(table.name()).stream().filter(row -> values.contains(row.get(column)))
                .map(LinkedHashMap::new).map(row -> (Map<String, Object>) row).toList();
    }

    @Override
    public Set<String> columns(String table) {
        return Set.of("id", "owner_id", "name", "note_id", "parent_id", "clan_id", "subject", "subject_id", "image_key",
                "source_id", "target_id", "page", "file_key", "thumb_key", "preview_key", "doc", "logical_key", "asset_id");
    }

    @Override
    public Set<String> requiredColumns(String table) {
        return required.getOrDefault(table, Set.of());
    }

    @Override
    public long countOwned(BackupTable table, long ownerId) {
        return ownedRows(table, ownerId).size();
    }

    @Override
    public List<String> ownedValues(BackupTable table, long ownerId, String column) {
        return ownedRows(table, ownerId).stream().map(row -> row.get(column)).map(value -> value == null ? null : String.valueOf(value)).toList();
    }

    @Override
    public Object insert(BackupTable table, Map<String, Object> row) {
        final Map<String, Object> stored = new LinkedHashMap<>(row);
        if (table.hasKey()) {
            stored.put(table.keyColumn(), nextKey);
        }
        add(table.name(), stored);
        return table.hasKey() ? nextKey++ : null;
    }

    @Override
    public Optional<Object> findMatch(BackupTable table, long ownerId, Map<String, Object> matchValues) {
        return ownedRows(table, ownerId).stream()
                .filter(row -> matchValues.entrySet().stream().allMatch(entry -> Objects.equals(row.get(entry.getKey()), entry.getValue())))
                .map(row -> row.get(table.keyColumn()))
                .findFirst();
    }

    @Override
    public void update(BackupTable table, Object key, Map<String, Object> values) {
        rows(table.name()).stream().filter(row -> Objects.equals(row.get(table.keyColumn()), key)).forEach(row -> row.putAll(values));
    }

    @Override
    public boolean isSharedRow(BackupTable table, Object key) {
        return rows(table.name()).stream()
                .anyMatch(row -> Objects.equals(row.get(table.keyColumn()), key) && row.get(table.ownerColumn()) == null);
    }
}
