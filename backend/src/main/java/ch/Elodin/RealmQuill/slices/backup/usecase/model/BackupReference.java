package ch.Elodin.RealmQuill.slices.backup.usecase.model;

/** Column that holds the key of a row in another table of the backup. */
public record BackupReference(String column, String table) {
}
