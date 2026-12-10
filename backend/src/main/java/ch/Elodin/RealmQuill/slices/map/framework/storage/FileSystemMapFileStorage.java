package ch.Elodin.RealmQuill.slices.map.framework.storage;

import ch.Elodin.RealmQuill.slices.map.usecase.MapFileStorage;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

/** Map files in a local folder (in production a Docker volume). Keys are random names with an extension. */
public class FileSystemMapFileStorage implements MapFileStorage {

    // A key from the database must never reach outside the folder (no "..", no slashes).
    private static final Pattern VALID_KEY = Pattern.compile("[0-9a-f\\-]{36}\\.[a-z]{2,5}");
    private static final Pattern VALID_EXTENSION = Pattern.compile("[a-z]{2,5}");

    private final Path directory;

    public FileSystemMapFileStorage(Path directory) {
        this.directory = directory.toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.directory);
        } catch (IOException e) {
            throw new UncheckedIOException("Ordner für Kartendateien fehlt: " + this.directory, e);
        }
    }

    @Override
    public String store(byte[] content, String extension) {
        if (!VALID_EXTENSION.matcher(extension).matches()) {
            throw new IllegalArgumentException("Ungültige Dateiendung: " + extension);
        }
        final String key = UUID.randomUUID() + "." + extension;
        try {
            Files.write(directory.resolve(key), content);
        } catch (IOException e) {
            throw new UncheckedIOException("Kartendatei nicht gespeichert", e);
        }
        return key;
    }

    @Override
    public Optional<byte[]> load(String key) {
        final Optional<Path> file = fileOf(key);
        if (file.isEmpty() || !Files.isRegularFile(file.get())) {
            return Optional.empty();
        }
        try {
            return Optional.of(Files.readAllBytes(file.get()));
        } catch (IOException e) {
            throw new UncheckedIOException("Kartendatei nicht lesbar: " + key, e);
        }
    }

    @Override
    public void delete(String key) {
        final Optional<Path> file = fileOf(key);
        if (file.isEmpty()) {
            return;
        }
        try {
            Files.deleteIfExists(file.get());
        } catch (IOException e) {
            throw new UncheckedIOException("Kartendatei nicht gelöscht: " + key, e);
        }
    }

    private Optional<Path> fileOf(String key) {
        return key != null && VALID_KEY.matcher(key).matches() ? Optional.of(directory.resolve(key)) : Optional.empty();
    }
}
