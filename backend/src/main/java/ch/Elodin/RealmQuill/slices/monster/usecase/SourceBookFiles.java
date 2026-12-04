package ch.Elodin.RealmQuill.slices.monster.usecase;

import java.io.InputStream;
import java.util.Optional;

/** PDF files of the own source books. The key is chosen by the storage and contains no user input. */
public interface SourceBookFiles {

    /** Writes the content to a new file and returns its key. */
    String store(InputStream content);

    /** Empty if the key is unknown or the file is missing. */
    Optional<InputStream> open(String key);

    /** A missing file is no error. */
    void delete(String key);
}
