package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

import java.io.InputStream;
import java.util.Optional;

/** PDF files of the own source books. The key is chosen by the storage and contains no user input. */
public interface SourceBookFiles {

    /** Writes the content to a new file and returns its key. */
    String store(InputStream content);

    /** Empty if the key is unknown or the file is missing. A new upload has a new key, so the key is the version. */
    Optional<SourceBookFile> locate(String key);

    /** A missing file is no error. */
    void delete(String key);
}
