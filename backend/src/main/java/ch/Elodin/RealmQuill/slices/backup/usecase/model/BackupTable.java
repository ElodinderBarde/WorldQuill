package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Supplier;
import java.util.stream.Stream;

/**
 * How the backup reads and writes one table.
 *
 * @param name           table name
 * @param keyColumn      generated key (AUTO_INCREMENT); null for a table whose key consists of references only
 * @param ownerColumn    column with the user id; null for a dependent table (see parent)
 * @param parent         dependent table only: its rows belong to the exported rows of parent.table()
 * @param references     columns that point to a row of another table in the backup; the import replaces the old id
 *                       by the new one. Columns that point to shared tables (races, names, items) keep their value.
 * @param subject        column whose target table depends on a type column (gallery image of a clan, place, ...)
 * @param matchColumns   the import reuses an existing row of the user with the same values (and overwrites it)
 *                       instead of inserting a second one; for start data that every user has (notes, layouts)
 * @param imageKeyColumn column with the key of a stored image; the image goes into the archive
 * @param omittedColumns columns that the backup leaves out (legacy columns with a global unique key)
 * @param fileColumns    columns with the key of a stored file (Map Maker); the file goes into the archive
 * @param jsonReferences JSON columns that hold keys of other tables of the backup
 * @param freshValues    columns that get a new value at the import (keys that are unique over all users)
 */
public record BackupTable(String name, String keyColumn, String ownerColumn, BackupReference parent,
                          List<BackupReference> references, SubjectReference subject, List<String> matchColumns,
                          String imageKeyColumn, List<String> omittedColumns, List<String> fileColumns,
                          List<JsonReference> jsonReferences, List<FreshValue> freshValues) {

    public BackupTable {
        Objects.requireNonNull(name, "name");
        if ((ownerColumn == null) == (parent == null)) {
            throw new IllegalArgumentException(name + ": either an owner column or a parent table");
        }
        references = List.copyOf(references);
        matchColumns = List.copyOf(matchColumns);
        omittedColumns = List.copyOf(omittedColumns);
        fileColumns = List.copyOf(fileColumns);
        jsonReferences = List.copyOf(jsonReferences);
        freshValues = List.copyOf(freshValues);
    }

    /** Table with an owner column. */
    public static BackupTable owned(String name, String keyColumn, String ownerColumn) {
        return new BackupTable(name, keyColumn, ownerColumn, null, List.of(), null, List.of(), null, List.of(),
                List.of(), List.of(), List.of());
    }

    /** Table without owner column: the rows whose column parentColumn points to an exported row of parentTable. */
    public static BackupTable dependent(String name, String keyColumn, String parentColumn, String parentTable) {
        return new BackupTable(name, keyColumn, null, new BackupReference(parentColumn, parentTable),
                List.of(), null, List.of(), null, List.of(), List.of(), List.of(), List.of());
    }

    /** Adds references, given as pairs column, table. */
    public BackupTable refs(String... columnTablePairs) {
        return withReferences(false, columnTablePairs);
    }

    /** Adds references to tables with own and shared rows (see {@link BackupReference#sharedRows()}). */
    public BackupTable refsWithSharedRows(String... columnTablePairs) {
        return withReferences(true, columnTablePairs);
    }

    private BackupTable withReferences(boolean sharedRows, String... columnTablePairs) {
        if (columnTablePairs.length % 2 != 0) {
            throw new IllegalArgumentException(name + ": references need pairs of column and table");
        }
        final List<BackupReference> added = Stream.iterate(0, index -> index < columnTablePairs.length, index -> index + 2)
                .map(index -> new BackupReference(columnTablePairs[index], columnTablePairs[index + 1], sharedRows))
                .toList();
        return new BackupTable(name, keyColumn, ownerColumn, parent,
                Stream.concat(references.stream(), added.stream()).toList(), subject, matchColumns, imageKeyColumn,
                omittedColumns, fileColumns, jsonReferences, freshValues);
    }

    public BackupTable subject(String column, String typeColumn, Map<String, String> tableByType) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references,
                new SubjectReference(column, typeColumn, tableByType), matchColumns, imageKeyColumn, omittedColumns,
                fileColumns, jsonReferences, freshValues);
    }

    public BackupTable matchBy(String... columns) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, List.of(columns), imageKeyColumn,
                omittedColumns, fileColumns, jsonReferences, freshValues);
    }

    public BackupTable image(String column) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, matchColumns, column, omittedColumns,
                fileColumns, jsonReferences, freshValues);
    }

    public BackupTable omit(String... columns) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, matchColumns, imageKeyColumn,
                List.of(columns), fileColumns, jsonReferences, freshValues);
    }

    /** Columns with keys of stored files; a missing file skips a row with a NOT NULL column, else the column is null. */
    public BackupTable files(String... columns) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, matchColumns, imageKeyColumn,
                omittedColumns, List.of(columns), jsonReferences, freshValues);
    }

    /** JSON column with keys of the tables; the import writes it after those tables. */
    public BackupTable json(String column, JsonKeyRewriter rewriter, String... tables) {
        final JsonReference added = new JsonReference(column, List.of(tables), rewriter);
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, matchColumns, imageKeyColumn,
                omittedColumns, fileColumns, Stream.concat(jsonReferences.stream(), Stream.of(added)).toList(), freshValues);
    }

    /** Column that gets a new value at the import, from source. */
    public BackupTable fresh(String column, Supplier<Object> source) {
        final FreshValue added = new FreshValue(column, source);
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, matchColumns, imageKeyColumn,
                omittedColumns, fileColumns, jsonReferences, Stream.concat(freshValues.stream(), Stream.of(added)).toList());
    }

    public boolean isOwned() {
        return ownerColumn != null;
    }

    public boolean hasKey() {
        return keyColumn != null;
    }

    /** Fixed references into the backup: the parent column and the references (not the subject column). */
    public List<BackupReference> allReferences() {
        return Stream.concat(parent == null ? Stream.empty() : Stream.of(parent), references.stream()).toList();
    }

    /** JSON column with keys of other tables. */
    public record JsonReference(String column, List<String> tables, JsonKeyRewriter rewriter) {

        public JsonReference {
            tables = List.copyOf(tables);
        }
    }

    /** Column with a new value from source at the import. */
    public record FreshValue(String column, Supplier<Object> source) {
    }
}
