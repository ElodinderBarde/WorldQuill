package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import java.util.EnumSet;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * All tables of a backup. The list order is the export order: a dependent table comes after its parent.
 * The import order follows the required references (see {@link #importOrder}).
 */
public final class BackupSchema {

    private final Map<String, BackupTable> tables;
    private final Map<String, BackupPart> partOfTable;

    /** Schema without parts: every import takes all tables. */
    public BackupSchema(List<BackupTable> tables) {
        this(tables, Map.of());
    }

    /** @param partOfTable part of every table for the choice of the import; a table without part is always imported */
    public BackupSchema(List<BackupTable> tables, Map<String, BackupPart> partOfTable) {
        this.tables = tables.stream().collect(Collectors.toMap(BackupTable::name, Function.identity(),
                (first, second) -> { throw new IllegalArgumentException("Table twice: " + first.name()); },
                LinkedHashMap::new));
        this.partOfTable = Map.copyOf(partOfTable);
        tables.stream().filter(table -> !table.isOwned()).forEach(this::requireParentBefore);
    }

    public Optional<BackupPart> partOf(String table) {
        return Optional.ofNullable(partOfTable.get(table));
    }

    /** True when the import of the chosen parts takes the table (a table without part always). */
    public boolean isChosen(String table, Set<BackupPart> parts) {
        return partOf(table).map(parts::contains).orElse(true);
    }

    /** Other parts that the tables of the part point to (references, subjects, JSON columns). */
    public Set<BackupPart> usedParts(BackupPart part) {
        return tables.values().stream()
                .filter(table -> partOf(table.name()).filter(part::equals).isPresent())
                .flatMap(BackupSchema::targetTables)
                .map(this::partOf)
                .flatMap(Optional::stream)
                .filter(used -> used != part)
                .collect(Collectors.toCollection(() -> EnumSet.noneOf(BackupPart.class)));
    }

    private static Stream<String> targetTables(BackupTable table) {
        final Stream<String> subjects = table.subject() == null ? Stream.empty() : table.subject().tableByType().values().stream();
        return Stream.of(table.allReferences().stream().map(BackupReference::table), subjects,
                        table.jsonReferences().stream().flatMap(json -> json.tables().stream()))
                .flatMap(Function.identity());
    }

    public List<BackupTable> tables() {
        return List.copyOf(tables.values());
    }

    public boolean contains(String table) {
        return tables.containsKey(table);
    }

    public Optional<BackupTable> table(String name) {
        return Optional.ofNullable(tables.get(name));
    }

    /**
     * Order in which the import inserts the tables: a table comes after every table that a required (NOT NULL)
     * reference or a JSON column points to. Optional references may point forward; the import fills them in at the
     * end. A JSON column cannot do that, so its tables come first.
     * Among tables without such a dependency the list order stays.
     *
     * @param requiredColumns NOT NULL columns per table
     * @throws IllegalStateException if required references form a cycle
     */
    public List<BackupTable> importOrder(Map<String, Set<String>> requiredColumns) {
        final Map<String, Set<String>> waitsFor = new LinkedHashMap<>();
        tables.values().forEach(table -> waitsFor.put(table.name(), requiredTargets(table, requiredColumns)));
        final List<BackupTable> order = new ArrayList<>();
        while (!waitsFor.isEmpty()) {
            final String next = waitsFor.entrySet().stream()
                    .filter(entry -> entry.getValue().stream().noneMatch(waitsFor::containsKey))
                    .map(Map.Entry::getKey)
                    .findFirst()
                    .orElseThrow(() -> new IllegalStateException("Required references form a cycle: " + waitsFor.keySet()));
            order.add(tables.get(next));
            waitsFor.remove(next);
        }
        return order;
    }

    private Set<String> requiredTargets(BackupTable table, Map<String, Set<String>> requiredColumns) {
        final Set<String> required = requiredColumns.getOrDefault(table.name(), Set.of());
        return Stream.concat(table.allReferences().stream()
                                .filter(reference -> required.contains(reference.column()))
                                .map(BackupReference::table),
                        table.jsonReferences().stream().flatMap(json -> json.tables().stream()))
                .filter(target -> !target.equals(table.name()))
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }

    private void requireParentBefore(BackupTable dependent) {
        final List<String> names = List.copyOf(tables.keySet());
        if (names.indexOf(dependent.parent().table()) < 0 || names.indexOf(dependent.parent().table()) > names.indexOf(dependent.name())) {
            throw new IllegalArgumentException(dependent.name() + ": parent table must come first");
        }
    }
}
