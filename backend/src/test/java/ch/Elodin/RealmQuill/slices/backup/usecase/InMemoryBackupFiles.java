package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupFile;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Files in a map; a file with the extension "bad" counts as refused content. */
class InMemoryBackupFiles implements BackupFiles {

    static final String REFUSED_EXTENSION = "bad";

    final Map<String, BackupFile> stored = new HashMap<>();
    private int nextKey = 1;

    @Override
    public Optional<BackupFile> load(String key) {
        return Optional.ofNullable(stored.get(key));
    }

    @Override
    public Optional<String> store(BackupFile file) {
        if (REFUSED_EXTENSION.equals(file.extension())) {
            return Optional.empty();
        }
        final String key = "new-" + nextKey++ + "." + file.extension();
        stored.put(key, file);
        return Optional.of(key);
    }
}
