package ch.Elodin.RealmQuill.slices.monster.framework.storage;

import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookFiles;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Own source books as files in one folder (app.own-source-books.directory). The key is a random file name;
 * only keys of this form are opened, so a key can never leave the folder.
 */
@Component
public class FileSystemSourceBookFiles implements SourceBookFiles {

    private static final String PDF_SUFFIX = ".pdf";
    private static final Pattern KEY_PATTERN = Pattern.compile("[0-9a-f-]{36}\\.pdf");
    private static final String VERSION_PREFIX = "own:";

    private final Path directory;

    public FileSystemSourceBookFiles(@Value("${app.own-source-books.directory}") String directory) {
        this.directory = Path.of(directory).toAbsolutePath().normalize();
    }

    @Override
    public String store(InputStream content) {
        final String key = UUID.randomUUID() + PDF_SUFFIX;
        final Path file = directory.resolve(key);
        try {
            Files.createDirectories(directory);
            Files.copy(content, file);
        } catch (IOException e) {
            deletePartialFile(file);
            throw new UncheckedIOException("Das PDF konnte nicht gespeichert werden", e);
        }
        return key;
    }

    @Override
    public Optional<SourceBookFile> locate(String key) {
        if (!isValid(key) || !Files.isRegularFile(directory.resolve(key))) {
            return Optional.empty();
        }
        return Optional.of(new SourceBookFile(directory.resolve(key), VERSION_PREFIX + key));
    }

    @Override
    public void delete(String key) {
        if (!isValid(key)) {
            return;
        }
        try {
            Files.deleteIfExists(directory.resolve(key));
        } catch (IOException e) {
            throw new UncheckedIOException("Das PDF konnte nicht gelöscht werden", e);
        }
    }

    private static boolean isValid(String key) {
        return key != null && KEY_PATTERN.matcher(key).matches();
    }

    private static void deletePartialFile(Path file) {
        try {
            Files.deleteIfExists(file);
        } catch (IOException ignored) {
            // The copy failed already; the error of the copy is the one to report.
        }
    }
}
