package ch.Elodin.RealmQuill.core.framework.image;

import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FileSystemImageStorageTest {

    private static final byte[] CONTENT = {1, 2, 3};

    @TempDir
    Path directory;

    @Test
    void storedImage_canBeLoadedAndDeleted() {
        final FileSystemImageStorage storage = new FileSystemImageStorage(directory.toString());

        final String key = storage.store(new StoredImage(CONTENT, ImageType.WEBP));

        assertTrue(key.endsWith(".webp"));
        assertEquals(Optional.of(new StoredImage(CONTENT, ImageType.WEBP)), storage.load(key));
        storage.delete(key);
        assertTrue(storage.load(key).isEmpty());
    }

    @Test
    void keyOutsideTheFolder_isNotRead() throws Exception {
        Files.writeString(directory.resolve("secret.png"), "x");
        final FileSystemImageStorage storage = new FileSystemImageStorage(directory.resolve("images").toString());

        assertTrue(storage.load("../secret.png").isEmpty());
        assertTrue(storage.load("secret.png").isEmpty());
    }
}
