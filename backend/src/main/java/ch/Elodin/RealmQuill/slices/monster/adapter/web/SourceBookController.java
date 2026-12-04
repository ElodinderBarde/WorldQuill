package ch.Elodin.RealmQuill.slices.monster.adapter.web;

import ch.Elodin.RealmQuill.slices.monster.usecase.OwnSourceBookInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookStorage;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.request.WebRequest;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.Map;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.Stream;

/**
 * PDF files of the source books for the page view of the monster board: the own copy of the user first
 * (OwnSourceBookController), else the shared book of the administrator if the user may read it.
 * The browser keeps the PDFs (private cache) and asks again with the ETag; an unchanged file answers 304.
 */
@RestController
@RequestMapping("/api/monsters")
public class SourceBookController {

    private final SourceBookStorage storage;
    private final SourceAccessInteractor sourceAccess;
    private final OwnSourceBookInteractor ownBooks;
    private final SourceBookInteractor sourceBooks;

    public SourceBookController(SourceBookStorage storage, SourceAccessInteractor sourceAccess,
                                OwnSourceBookInteractor ownBooks, SourceBookInteractor sourceBooks) {
        this.storage = storage;
        this.sourceAccess = sourceAccess;
        this.ownBooks = ownBooks;
        this.sourceBooks = sourceBooks;
    }

    /** Answer { books: [names the user may open, own and shared], location: folder of the shared files }. */
    @GetMapping("/source-books")
    public Map<String, Object> list() {
        final TreeSet<String> books = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        Stream.concat(ownBooks.availableNames().stream(), storage.bookNames().stream().filter(sourceAccess::mayRead))
                .forEach(books::add);
        return Map.of("books", books.stream().toList(), "location", storage.location());
    }

    /** The whole book. A book the user may not see answers like a missing book (404), so its existence stays hidden. */
    @GetMapping("/source-books/{bookName}")
    public ResponseEntity<Resource> pdf(@PathVariable String bookName, WebRequest request) {
        final SourceBookFile book = sourceBooks.book(bookName);
        return cachedPdf(book.file(), book.version(), request);
    }

    /** Only the pages of the monster (page1 to page3, ascending) as a small PDF. */
    @GetMapping("/{id}/source-pages")
    public ResponseEntity<Resource> sourcePages(@PathVariable int id, WebRequest request) {
        final Path pages = sourceBooks.pagesOf(id);
        // The name of the cached file contains the version of the book and the pages.
        return cachedPdf(pages, pages.getFileName().toString(), request);
    }

    // The ETag hides the version (it may contain the name of a shared book file).
    private static ResponseEntity<Resource> cachedPdf(Path file, String version, WebRequest request) {
        final String eTag = "\"" + UUID.nameUUIDFromBytes(version.getBytes(StandardCharsets.UTF_8)) + "\"";
        final CacheControl cacheControl = CacheControl.noCache().cachePrivate();
        if (request.checkNotModified(eTag)) {
            return ResponseEntity.status(HttpStatus.NOT_MODIFIED).eTag(eTag).cacheControl(cacheControl).build();
        }
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).eTag(eTag).cacheControl(cacheControl)
                .body(new FileSystemResource(file));
    }
}
