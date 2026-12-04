package ch.Elodin.RealmQuill.slices.monster.framework.storage;

import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookStorage;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Stream;

/**
 * Source books as PDF files in one folder (app.source-books.directory). Only files that are listed in the folder
 * are opened: a name from a request is never used as a path, so "../" cannot leave the folder.
 */
@Component
public class FileSystemSourceBookStorage implements SourceBookStorage {

    private static final String PDF_SUFFIX = ".pdf";
    private static final String VERSION_PREFIX = "shared:";
    private static final String VERSION_SEPARATOR = ":";

    private final Path directory;

    public FileSystemSourceBookStorage(@Value("${app.source-books.directory:./data/source-books}") String directory) {
        this.directory = Path.of(directory).toAbsolutePath().normalize();
    }

    @Override
    public List<String> bookNames() {
        return pdfFiles().map(FileSystemSourceBookStorage::bookNameOf).sorted(String.CASE_INSENSITIVE_ORDER).toList();
    }

    @Override
    public Optional<SourceBookFile> locate(String bookName) {
        if (bookName == null || bookName.isBlank()) {
            return Optional.empty();
        }
        final String wanted = bookName.trim().toLowerCase(Locale.ROOT);
        return pdfFiles()
                .filter(file -> bookNameOf(file).toLowerCase(Locale.ROOT).equals(wanted))
                .findFirst()
                .map(FileSystemSourceBookStorage::bookFile);
    }

    @Override
    public String location() {
        return directory.toString();
    }

    private Stream<Path> pdfFiles() {
        if (!Files.isDirectory(directory)) {
            return Stream.empty();
        }
        try (Stream<Path> files = Files.list(directory)) {
            return files.filter(Files::isRegularFile)
                    .filter(file -> file.getFileName().toString().toLowerCase(Locale.ROOT).endsWith(PDF_SUFFIX))
                    .toList().stream();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String bookNameOf(Path file) {
        final String fileName = file.getFileName().toString();
        return fileName.substring(0, fileName.length() - PDF_SUFFIX.length());
    }

    // A new copy of the book (scp) changes the time or the size, so the cached pages of the old copy are not used.
    private static SourceBookFile bookFile(Path file) {
        try {
            final String version = VERSION_PREFIX + file.getFileName() + VERSION_SEPARATOR
                    + Files.getLastModifiedTime(file).toMillis() + VERSION_SEPARATOR + Files.size(file);
            return new SourceBookFile(file, version);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
