package ch.Elodin.RealmQuill.core.framework.image;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Stores images as files in one folder (app.images.directory, environment variable IMAGE_DIRECTORY).
 * The key is a random file name; it cannot be guessed and contains no user input.
 * Primary ImageStorage: every use case gets this class unless its configuration asks for another one.
 */
@Primary
@Component
public class FileSystemImageStorage implements ImageStorage {

    // Only keys that this class has created; this also blocks paths like "../application.properties".
    private static final Pattern KEY_PATTERN = Pattern.compile("[0-9a-f-]{36}\\.([a-z]+)");
    private static final int EXTENSION_GROUP = 1;

    private final Path directory;

    public FileSystemImageStorage(@Value("${app.images.directory}") String directory) {
        this.directory = Path.of(directory).toAbsolutePath().normalize();
    }

    @Override
    public String store(StoredImage image) {
        final String key = UUID.randomUUID() + "." + image.type().fileExtension();
        try {
            Files.createDirectories(directory);
            Files.write(directory.resolve(key), image.content());
        } catch (IOException e) {
            throw new UncheckedIOException("Bild konnte nicht gespeichert werden", e);
        }
        return key;
    }

    @Override
    public Optional<StoredImage> load(String key) {
        final Optional<ImageType> type = typeOf(key);
        final Path file = directory.resolve(key);
        if (type.isEmpty() || !Files.isRegularFile(file)) {
            return Optional.empty();
        }
        try {
            return Optional.of(new StoredImage(Files.readAllBytes(file), type.get()));
        } catch (IOException e) {
            throw new UncheckedIOException("Bild konnte nicht gelesen werden", e);
        }
    }

    @Override
    public void delete(String key) {
        if (typeOf(key).isEmpty()) {
            return;
        }
        try {
            Files.deleteIfExists(directory.resolve(key));
        } catch (IOException e) {
            throw new UncheckedIOException("Bild konnte nicht gelöscht werden", e);
        }
    }

    private Optional<ImageType> typeOf(String key) {
        final Matcher matcher = KEY_PATTERN.matcher(key == null ? "" : key);
        return matcher.matches() ? ImageType.ofFileExtension(matcher.group(EXTENSION_GROUP)) : Optional.empty();
    }
}
