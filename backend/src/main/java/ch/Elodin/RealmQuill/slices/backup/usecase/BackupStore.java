package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Row access of the backup, table by table. Values are JSON friendly: numbers, strings, booleans, null;
 * date and time values as text. Every method restricts owned tables to the given owner.
 */
public interface BackupStore {

    List<Map<String, Object>> ownedRows(BackupTable table, long ownerId);

    /** Rows of a dependent table whose column holds one of the values. */
    List<Map<String, Object>> rowsWhereIn(BackupTable table, String column, Collection<Object> values);

    /** Columns of the table; the import ignores any other name in an archive. */
    Set<String> columns(String table);

    /** NOT NULL columns of the table. */
    Set<String> requiredColumns(String table);

    long countOwned(BackupTable table, long ownerId);

    /** Values of one column of the rows of the owner, as text (null stays null). */
    List<String> ownedValues(BackupTable table, long ownerId, String column);

    /** Inserts the row; returns the generated key, or null for a table without generated key. */
    Object insert(BackupTable table, Map<String, Object> row);

    /** Key of a row of the owner with the same values in the match columns (null values match null). */
    Optional<Object> findMatch(BackupTable table, long ownerId, Map<String, Object> matchValues);

    void update(BackupTable table, Object key, Map<String, Object> values);

    /** The row exists and has no owner (shared row of all users, e.g. a global shop position). */
    boolean isSharedRow(BackupTable table, Object key);
}
