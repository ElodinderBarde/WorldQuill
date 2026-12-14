package ch.Elodin.RealmQuill.slices.backup.adapter.archive;

import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupArchive;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupFile;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ZipBackupCodecTest {

    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 1, 2};

    private final ZipBackupCodec codec = new ZipBackupCodec(new ObjectMapper());

    @Test
    void writeThenRead_keepsRowsAndImages_markdownIsOnlyForPeople() {
        final BackupArchive original = new BackupArchive(BackupArchive.FORMAT_VERSION, "2026-12-03T12:00:00Z",
                Map.of("npc", List.of(Map.of("id", 1, "name", "Alrik Testmann"))),
                Map.of("a/b.png", new StoredImage(PNG, ImageType.PNG)),
                Map.of("notes/Nullstadt.md", "# Nullstadt"));

        final BackupArchive read = codec.read(new ByteArrayInputStream(write(original)));

        assertEquals(original.rows(), read.rows());
        assertArrayEquals(PNG, read.images().get("a/b.png").content());
        assertEquals("2026-12-03T12:00:00Z", read.createdAt());
        assertTrue(read.markdown().isEmpty());
    }

    @Test
    void writeThenRead_keepsTheMapFiles_withTheirExtension() {
        final BackupFile svg = new BackupFile("<svg/>".getBytes(StandardCharsets.UTF_8), "svg");
        final BackupArchive original = new BackupArchive(BackupArchive.FORMAT_VERSION, "now", Map.of(), Map.of(), Map.of(),
                Map.of("0f0e-key.svg", svg));

        final BackupArchive read = codec.read(new ByteArrayInputStream(write(original)));

        assertEquals(Map.of("0f0e-key.svg", svg), read.files());
    }

    @Test
    void fileWithoutManifest_orNoZip_isRefused() throws IOException {
        assertThrows(IllegalArgumentException.class, () -> codec.read(new ByteArrayInputStream(zip("data/npc.json", "[]"))));
        assertThrows(IllegalArgumentException.class,
                () -> codec.read(new ByteArrayInputStream(zip(ZipBackupCodec.MANIFEST, "kein json"))));
    }

    @Test
    void imageWhoseContentDoesNotFitItsName_isLeftOut() throws IOException {
        final ByteArrayOutputStream file = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(file)) {
            entry(zip, ZipBackupCodec.MANIFEST, "{\"formatVersion\":1,\"createdAt\":\"x\",\"tables\":[]}".getBytes(StandardCharsets.UTF_8));
            entry(zip, ZipBackupCodec.IMAGE_FOLDER + "fake.png", "<script>".getBytes(StandardCharsets.UTF_8));
            entry(zip, ZipBackupCodec.IMAGE_FOLDER + "real.jpg", PNG);
        }

        assertTrue(codec.read(new ByteArrayInputStream(file.toByteArray())).images().isEmpty());
    }

    private byte[] write(BackupArchive archive) {
        final ByteArrayOutputStream file = new ByteArrayOutputStream();
        codec.write(archive, file);
        return file.toByteArray();
    }

    private static byte[] zip(String name, String content) throws IOException {
        final ByteArrayOutputStream file = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(file)) {
            entry(zip, name, content.getBytes(StandardCharsets.UTF_8));
        }
        return file.toByteArray();
    }

    private static void entry(ZipOutputStream zip, String name, byte[] content) throws IOException {
        zip.putNextEntry(new ZipEntry(name));
        zip.write(content);
        zip.closeEntry();
    }
}
