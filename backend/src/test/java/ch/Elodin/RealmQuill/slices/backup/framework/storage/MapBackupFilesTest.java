package ch.Elodin.RealmQuill.slices.backup.framework.storage;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupFile;
import ch.Elodin.RealmQuill.slices.map.usecase.InMemoryMapFileStorage;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.SvgSanitizer;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

/** An archive may come from anywhere: the import accepts only what an upload accepts. */
class MapBackupFilesTest {

    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 1, 2};

    private final InMemoryMapFileStorage storage = new InMemoryMapFileStorage();
    private final MapBackupFiles files = new MapBackupFiles(storage, new SvgSanitizer());

    @Test
    void aPictureWhoseContentFitsItsExtensionIsStored() {
        final Optional<String> key = files.store(new BackupFile(PNG, "png"));

        assertThat(key).isPresent();
        assertThat(files.load(key.get())).contains(new BackupFile(PNG, "png"));
    }

    @Test
    void contentThatDoesNotFitItsExtension_orNoPicture_isRefused() {
        assertThat(files.store(new BackupFile(PNG, "svg"))).isEmpty();
        assertThat(files.store(new BackupFile("<html><script/></html>".getBytes(StandardCharsets.UTF_8), "svg"))).isEmpty();
        assertThat(storage.size()).isZero();
    }

    @Test
    void anSvgLosesItsScriptsAsAtTheUpload() {
        final String svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 10 10\"><script>alert(1)</script>"
                + "<rect width=\"10\" height=\"10\" onclick=\"alert(2)\"/></svg>";

        final String key = files.store(new BackupFile(svg.getBytes(StandardCharsets.UTF_8), "svg")).orElseThrow();

        final String stored = new String(storage.load(key).orElseThrow(), StandardCharsets.UTF_8);
        assertThat(stored).contains("<rect").doesNotContain("script").doesNotContain("onclick");
    }
}
