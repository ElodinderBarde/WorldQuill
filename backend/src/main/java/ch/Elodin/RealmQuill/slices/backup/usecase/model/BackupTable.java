package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import java.util.List;
import java.util.Map;
import java.util.Objects;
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
 */
public record BackupTable(String name, String keyColumn, String ownerColumn, BackupReference parent,
                          List<BackupReference> references, SubjectReference subject, List<String> matchColumns,
                          String imageKeyColumn, List<String> omittedColumns) {

    public BackupTable {
        Objects.requireNonNull(name, "name");
        if ((ownerColumn == null) == (parent == null)) {
            throw new IllegalArgumentException(name + ": either an owner column or a parent table");
        }
        references = List.copyOf(references);
        matchColumns = List.copyOf(matchColumns);
        omittedColumns = List.copyOf(omittedColumns);
    }

    /** Table with an owner column. */
    public static BackupTable owned(String name, String keyColumn, String ownerColumn) {
        return new BackupTable(name, keyColumn, ownerColumn, null, List.of(), null, List.of(), null, List.of());
    }

    /** Table without owner column: the rows whose column parentColumn points to an exported row of parentTable. */
    public static BackupTable dependent(String name, String keyColumn, String parentColumn, String parentTable) {
        return new BackupTable(name, keyColumn, null, new BackupReference(parentColumn, parentTable),
                List.of(), null, List.of(), null, List.of());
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
                omittedColumns);
    }

    public BackupTable subject(String column, String typeColumn, Map<String, String> tableByType) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references,
                new SubjectReference(column, typeColumn, tableByType), matchColumns, imageKeyColumn, omittedColumns);
    }

    public BackupTable matchBy(String... columns) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, List.of(columns), imageKeyColumn,
                omittedColumns);
    }

    public BackupTable image(String column) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, matchColumns, column, omittedColumns);
    }

    public BackupTable omit(String... columns) {
        return new BackupTable(name, keyColumn, ownerColumn, parent, references, subject, matchColumns, imageKeyColumn,
                List.of(columns));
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
}
