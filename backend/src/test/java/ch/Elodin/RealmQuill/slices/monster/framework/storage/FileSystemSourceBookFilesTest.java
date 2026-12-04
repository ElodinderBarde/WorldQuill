package ch.Elodin.RealmQuill.slices.monster.framework.storage;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FileSystemSourceBookFilesTest {

    private static final byte[] PDF = "%PDF-1.7".getBytes(StandardCharsets.US_ASCII);

    @TempDir
    Path folder;

    @Test
    void storeOpenDelete() throws Exception {
        final FileSystemSourceBookFiles files = new FileSystemSourceBookFiles(folder.resolve("own").toString());

        final String key = files.store(new ByteArrayInputStream(PDF));
        final var book = files.locate(key).orElseThrow();
        assertArrayEquals(PDF, Files.readAllBytes(book.file()));
        assertEquals("own:" + key, book.version());
        files.delete(key);

        assertTrue(files.locate(key).isEmpty());
    }

    @Test
    void foreignKeys_areNeverOpened() throws Exception {
        Files.writeString(folder.resolve("geheim.pdf"), "x");
        final FileSystemSourceBookFiles files = new FileSystemSourceBookFiles(folder.resolve("own").toString());

        assertTrue(files.locate("../geheim.pdf").isEmpty());
        assertTrue(files.locate(null).isEmpty());
        files.delete("../geheim.pdf");
        assertFalse(Files.notExists(folder.resolve("geheim.pdf")));
    }
}
