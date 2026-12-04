package ch.Elodin.RealmQuill.slices.monster.framework.storage;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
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
        try (InputStream content = files.open(key).orElseThrow()) {
            assertArrayEquals(PDF, content.readAllBytes());
        }
        files.delete(key);

        assertTrue(files.open(key).isEmpty());
    }

    @Test
    void foreignKeys_areNeverOpened() throws Exception {
        Files.writeString(folder.resolve("geheim.pdf"), "x");
        final FileSystemSourceBookFiles files = new FileSystemSourceBookFiles(folder.resolve("own").toString());

        assertTrue(files.open("../geheim.pdf").isEmpty());
        assertTrue(files.open(null).isEmpty());
        files.delete("../geheim.pdf");
        assertFalse(Files.notExists(folder.resolve("geheim.pdf")));
    }
}
