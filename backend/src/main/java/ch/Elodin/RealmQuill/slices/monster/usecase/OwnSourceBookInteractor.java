package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.slices.monster.entity.OwnSourceBook;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

/**
 * Own PDF copies of source books. Each user sees only his own books. Limits: MAX_FILE_BYTES per file (Cloudflare
 * passes at most 100 MB per request) and QUOTA_BYTES per user (disk of the server). The same name replaces the book.
 */
public class OwnSourceBookInteractor {

    private static final long MEGABYTE = 1024L * 1024L;
    public static final long MAX_FILE_BYTES = 100 * MEGABYTE;
    public static final long QUOTA_BYTES = 500 * MEGABYTE;
    // Every PDF file starts with these bytes.
    private static final byte[] PDF_SIGNATURE = "%PDF-".getBytes(StandardCharsets.US_ASCII);
    // The name is part of the URL of the PDF (/api/monsters/source-books/{name}); Tomcat refuses encoded slashes.
    private static final String FORBIDDEN_NAME_CHARACTERS = "/\\";

    private final OwnSourceBookGateway gateway;
    private final SourceBookFiles files;
    private final SourceBookPages pages;
    private final Clock clock;

    public OwnSourceBookInteractor(OwnSourceBookGateway gateway, SourceBookFiles files, SourceBookPages pages, Clock clock) {
        this.gateway = gateway;
        this.files = files;
        this.pages = pages;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<OwnSourceBook> list() {
        return gateway.findAllOrderedByName();
    }

    /** Space that the files of the current user take; books without file count nothing. */
    @Transactional(readOnly = true)
    public long usedBytes() {
        return sizeOfFiles(gateway.findAllOrderedByName());
    }

    /** New book, or a new file for the book with the same name. content must start with the PDF signature. */
    @Transactional
    public OwnSourceBook add(String name, long sizeBytes, InputStream content) {
        final String validName = validName(name);
        requireAllowedSize(sizeBytes);
        final List<OwnSourceBook> books = gateway.findAllOrderedByName();
        final Optional<OwnSourceBook> existing = gateway.findByName(validName);
        final long replacedBytes = existing.filter(OwnSourceBook::hasFile).map(OwnSourceBook::getSizeBytes).orElse(0L);
        final long usedAfter = sizeOfFiles(books) - replacedBytes + sizeBytes;
        if (usedAfter > QUOTA_BYTES) {
            throw new IllegalArgumentException("Kein Platz mehr: Die eigenen Quellbücher belegen " + megabytes(sizeOfFiles(books))
                    + " von " + megabytes(QUOTA_BYTES) + ". Zuerst ein Buch löschen.");
        }
        final String key = files.store(requirePdf(content));
        final OwnSourceBook book = existing.orElseGet(OwnSourceBook::new);
        final String oldKey = book.getFileKey();
        book.setName(validName);
        book.setFileKey(key);
        book.setSizeBytes(sizeBytes);
        book.setCreatedAt(clock.instant());
        final OwnSourceBook saved;
        try {
            saved = gateway.save(book);
        } catch (RuntimeException e) {
            files.delete(key);
            throw e;
        }
        if (oldKey != null) {
            deleteFile(oldKey);
        }
        return saved;
    }

    @Transactional
    public void delete(long id) {
        final OwnSourceBook book = gateway.getById(id);
        gateway.delete(book);
        if (book.hasFile()) {
            deleteFile(book.getFileKey());
        }
    }

    /** The PDF of the own book with this name; empty if there is none or its file is missing. */
    @Transactional(readOnly = true)
    public Optional<SourceBookFile> locate(String name) {
        if (name == null || name.isBlank()) {
            return Optional.empty();
        }
        return gateway.findByName(name.trim()).filter(OwnSourceBook::hasFile).flatMap(book -> files.locate(book.getFileKey()));
    }

    // The cut pages of the book go with the file: nobody can open them after the delete.
    private void deleteFile(String key) {
        files.locate(key).ifPresent(pages::evict);
        files.delete(key);
    }

    /** Names of the own books that have a file. */
    @Transactional(readOnly = true)
    public List<String> availableNames() {
        return gateway.findAllOrderedByName().stream().filter(OwnSourceBook::hasFile).map(OwnSourceBook::getName).toList();
    }

    private static long sizeOfFiles(List<OwnSourceBook> books) {
        return books.stream().filter(OwnSourceBook::hasFile).mapToLong(OwnSourceBook::getSizeBytes).sum();
    }

    private static void requireAllowedSize(long sizeBytes) {
        if (sizeBytes <= 0) {
            throw new IllegalArgumentException("Die Datei ist leer.");
        }
        if (sizeBytes > MAX_FILE_BYTES) {
            throw new IllegalArgumentException("Die Datei hat " + megabytes(sizeBytes) + ". Erlaubt sind höchstens "
                    + megabytes(MAX_FILE_BYTES) + " pro Buch.");
        }
    }

    private static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Der Name des Buchs fehlt.");
        }
        if (trimmed.length() > OwnSourceBook.MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist länger als " + OwnSourceBook.MAX_NAME_LENGTH + " Zeichen.");
        }
        if (trimmed.chars().anyMatch(character -> FORBIDDEN_NAME_CHARACTERS.indexOf(character) >= 0)) {
            throw new IllegalArgumentException("Der Name darf kein / und kein \\ enthalten.");
        }
        return trimmed;
    }

    private static InputStream requirePdf(InputStream content) {
        final BufferedInputStream buffered = new BufferedInputStream(content);
        buffered.mark(PDF_SIGNATURE.length);
        try {
            final byte[] head = buffered.readNBytes(PDF_SIGNATURE.length);
            buffered.reset();
            if (!Arrays.equals(head, PDF_SIGNATURE)) {
                throw new IllegalArgumentException("Die Datei ist kein PDF.");
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Die Datei konnte nicht gelesen werden", e);
        }
        return buffered;
    }

    private static String megabytes(long bytes) {
        return String.format(Locale.ROOT, "%.1f MB", (double) bytes / MEGABYTE);
    }
}
