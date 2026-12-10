package ch.Elodin.RealmQuill.slices.map.usecase;

import java.util.Optional;

/**
 * Port for files of the Map Maker (map previews, asset files, thumbnails). Files stay outside the database.
 * The key is a random name chosen by the adapter, never a path from user input.
 */
public interface MapFileStorage {

    /** Stores the bytes and returns a new, unique key. extension: without dot, for example "png". */
    String store(byte[] content, String extension);

    Optional<byte[]> load(String key);

    void delete(String key);
}
