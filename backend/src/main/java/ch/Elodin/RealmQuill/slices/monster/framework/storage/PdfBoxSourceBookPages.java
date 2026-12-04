package ch.Elodin.RealmQuill.slices.monster.framework.storage;

import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookPages;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourcePageMissingException;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.attribute.FileTime;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.time.Duration;
import java.util.HexFormat;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Cuts pages out of a source book with PDFBox and keeps the result in a cache folder
 * (app.source-book-pages.directory). Name of a cached file: hash of the book version, then the pages.
 * A file that nobody opened for UNUSED_DAYS is deleted (old versions of a book, deleted own books).
 */
@Component
public class PdfBoxSourceBookPages implements SourceBookPages {

    private static final Logger LOG = LoggerFactory.getLogger(PdfBoxSourceBookPages.class);
    private static final Duration UNUSED_TIME = Duration.ofDays(30);
    private static final String PDF_SUFFIX = ".pdf";
    private static final String PAGE_SEPARATOR = "-";
    // 128 bits of SHA-256: enough to tell the versions apart, short file names.
    private static final int VERSION_HASH_BYTES = 16;

    private final Path directory;
    private final Clock clock;

    // Two constructors: Spring needs to know which one is its own (the other one is for tests with a fixed clock).
    @Autowired
    public PdfBoxSourceBookPages(@Value("${app.source-book-pages.directory}") String directory) {
        this(Path.of(directory).toAbsolutePath().normalize(), Clock.systemUTC());
    }

    PdfBoxSourceBookPages(Path directory, Clock clock) {
        this.directory = directory;
        this.clock = clock;
    }

    @Override
    public Path extract(SourceBookFile book, List<Integer> pages) {
        final Path cached = directory.resolve(versionPrefix(book) + pages.stream().map(String::valueOf)
                .collect(Collectors.joining(PAGE_SEPARATOR)) + PDF_SUFFIX);
        try {
            if (Files.isRegularFile(cached)) {
                Files.setLastModifiedTime(cached, FileTime.from(clock.instant()));
                return cached;
            }
            Files.createDirectories(directory);
            final Path partial = Files.createTempFile(directory, "teil", PDF_SUFFIX);
            try {
                writePages(book.file(), pages, partial);
                // Two requests for the same pages at once: both write their own file, the last move wins.
                Files.move(partial, cached, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
            } finally {
                Files.deleteIfExists(partial);
            }
            return cached;
        } catch (IOException e) {
            throw new UncheckedIOException("Die Seiten konnten nicht aus dem PDF gelesen werden", e);
        }
    }

    @Override
    public void evict(SourceBookFile book) {
        final String prefix = versionPrefix(book);
        cachedFiles().filter(file -> file.getFileName().toString().startsWith(prefix)).forEach(PdfBoxSourceBookPages::delete);
    }

    /** Daily at 4 o'clock. */
    @Scheduled(cron = "0 0 4 * * *")
    public void deleteUnused() {
        final FileTime limit = FileTime.from(clock.instant().minus(UNUSED_TIME));
        cachedFiles().filter(file -> lastModified(file).compareTo(limit) < 0).forEach(PdfBoxSourceBookPages::delete);
    }

    private static void writePages(Path source, List<Integer> pages, Path target) throws IOException {
        // loadPDF(File) reads the book from the disk as needed; a large book is not loaded into the memory as a whole.
        try (PDDocument book = Loader.loadPDF(source.toFile());
             PDDocument extract = new PDDocument()) {
            final int pageCount = book.getNumberOfPages();
            for (final int page : pages) {
                if (page < 1 || page > pageCount) {
                    throw new SourcePageMissingException(page, pageCount);
                }
                extract.importPage(book.getPage(page - 1));
            }
            // Saved while the book is open: the imported pages still refer to its resources.
            extract.save(target.toFile());
        }
    }

    private Stream<Path> cachedFiles() {
        if (!Files.isDirectory(directory)) {
            return Stream.empty();
        }
        try (Stream<Path> files = Files.list(directory)) {
            return files.filter(Files::isRegularFile).toList().stream();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String versionPrefix(SourceBookFile book) {
        try {
            final byte[] hash = MessageDigest.getInstance("SHA-256").digest(book.version().getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash, 0, VERSION_HASH_BYTES) + "_";
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 fehlt in der Java-Laufzeit", e);
        }
    }

    private static FileTime lastModified(Path file) {
        try {
            return Files.getLastModifiedTime(file);
        } catch (IOException e) {
            return FileTime.fromMillis(0);
        }
    }

    private static void delete(Path file) {
        try {
            Files.deleteIfExists(file);
        } catch (IOException e) {
            LOG.warn("Seiten-Cache: {} nicht gelöscht: {}", file.getFileName(), e.getMessage());
        }
    }
}
