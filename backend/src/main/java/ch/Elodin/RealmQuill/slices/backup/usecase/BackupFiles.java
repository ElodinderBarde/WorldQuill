package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupFile;

import java.util.Optional;

/** Port for the stored files of the backup tables (columns BackupTable.fileColumns). */
public interface BackupFiles {

    /** Empty when no file with this key exists. */
    Optional<BackupFile> load(String key);

    /**
     * Stores the file of an archive and returns its new key. The adapter checks the content as at an upload: an
     * archive may come from anywhere.
     *
     * @return empty when the content is not accepted (unknown format, content does not fit the extension)
     */
    Optional<String> store(BackupFile file);
}
