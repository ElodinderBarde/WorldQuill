package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import java.util.List;
import java.util.Map;

/**
 * What a backup file holds, before the import.
 *
 * @param existingWorlds worlds of the account now; the import adds the worlds of the file to them
 * @param sameNameWorlds worlds of the file whose name the account already has (the import adds them a second time)
 */
public record BackupPreview(int formatVersion, String createdAt, List<Part> parts, int images, int files, long existingWorlds,
                           List<String> sameNameWorlds) {

    public BackupPreview {
        parts = List.copyOf(parts);
        sameNameWorlds = List.copyOf(sameNameWorlds);
    }

    /**
     * @param rowsPerTable rows of the file per table of the part
     * @param uses         other parts that rows of this part point to; without them these references stay empty
     */
    public record Part(BackupPart part, String label, int rows, Map<String, Integer> rowsPerTable, List<BackupPart> uses) {

        public Part {
            rowsPerTable = Map.copyOf(rowsPerTable);
            uses = List.copyOf(uses);
        }
    }
}
