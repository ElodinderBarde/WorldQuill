package ch.Elodin.RealmQuill.slices.monster.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.monster.usecase.OwnSourceBookInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookStorage;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import org.springframework.core.io.InputStreamResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.InputStream;
import java.util.Map;
import java.util.Optional;
import java.util.TreeSet;
import java.util.stream.Stream;

/**
 * PDF files of the source books for the page view of the monster board: the own copy of the user first
 * (OwnSourceBookController), else the shared book of the administrator if the user may read it.
 */
@RestController
@RequestMapping("/api/monsters/source-books")
public class SourceBookController {

    private final SourceBookStorage storage;
    private final SourceAccessInteractor sourceAccess;
    private final OwnSourceBookInteractor ownBooks;

    public SourceBookController(SourceBookStorage storage, SourceAccessInteractor sourceAccess,
                                OwnSourceBookInteractor ownBooks) {
        this.storage = storage;
        this.sourceAccess = sourceAccess;
        this.ownBooks = ownBooks;
    }

    /** Answer { books: [names the user may open, own and shared], location: folder of the shared files }. */
    @GetMapping
    public Map<String, Object> list() {
        final TreeSet<String> books = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        Stream.concat(ownBooks.availableNames().stream(), storage.bookNames().stream().filter(sourceAccess::mayRead))
                .forEach(books::add);
        return Map.of("books", books.stream().toList(), "location", storage.location());
    }

    /** A book the user may not see answers like a missing book (404), so its existence stays hidden. */
    @GetMapping("/{bookName}")
    public ResponseEntity<InputStreamResource> pdf(@PathVariable String bookName) {
        final Optional<InputStream> pdf = ownBooks.open(bookName)
                .or(() -> sourceAccess.mayRead(bookName) ? storage.open(bookName) : Optional.empty());
        return pdf
                .map(stream -> ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).body(new InputStreamResource(stream)))
                .orElseThrow(() -> new NotFoundException("Quellbuch", bookName));
    }
}
