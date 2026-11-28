package ch.Elodin.RealmQuill.core.usecase.image;

import java.util.Optional;

/**
 * Port for image files (NPC portraits, later maps and family trees).
 * The database stores only the key (table npc_picture); the content lies outside the database,
 * so dumps stay small. The adapter decides where: local folder now, object storage on a server later.
 */
public interface ImageStorage {

    /** Stores the image and returns its new, unique key. */
    String store(StoredImage image);

    /** Empty when no image with this key exists. */
    Optional<StoredImage> load(String key);

    void delete(String key);
}
