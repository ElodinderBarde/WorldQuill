package ch.Elodin.RealmQuill.slices.backup.usecase.model;

/**
 * Column that holds the key of a row in another table of the backup.
 *
 * @param sharedRows the target table also holds shared rows (owner column NULL, e.g. global shop positions); a key of
 *                   a shared row is not in the archive and keeps its value at the import
 */
public record BackupReference(String column, String table, boolean sharedRows) {

    public BackupReference(String column, String table) {
        this(column, table, false);
    }
}
