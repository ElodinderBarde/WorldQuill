package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import java.util.Map;

/**
 * Outcome of an import.
 *
 * @param rowsPerTable inserted or overwritten rows per table
 * @param images       stored images
 * @param skippedRows  rows left out because a required reference or the image was missing in the archive
 */
public record BackupImportResult(Map<String, Integer> rowsPerTable, int images, int skippedRows) {

    public BackupImportResult {
        rowsPerTable = Map.copyOf(rowsPerTable);
    }
}
