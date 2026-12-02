package ch.Elodin.RealmQuill.slices.monster.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookStorage;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import org.springframework.core.io.InputStreamResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** PDF files of the source books for the page view of the monster board. */
@RestController
@RequestMapping("/api/monsters/source-books")
public class SourceBookController {

    private final SourceBookStorage storage;
    private final SourceAccessInteractor sourceAccess;

    public SourceBookController(SourceBookStorage storage, SourceAccessInteractor sourceAccess) {
        this.storage = storage;
        this.sourceAccess = sourceAccess;
    }

    /** Answer { books: [names the user may open], location: folder of the files }. */
    @GetMapping
    public Map<String, Object> list() {
        return Map.of("books", storage.bookNames().stream().filter(sourceAccess::mayRead).toList(),
                "location", storage.location());
    }

    /** A book the user may not see answers like a missing book (404), so its existence stays hidden. */
    @GetMapping("/{bookName}")
    public ResponseEntity<InputStreamResource> pdf(@PathVariable String bookName) {
        if (!sourceAccess.mayRead(bookName)) {
            throw new NotFoundException("Quellbuch", bookName);
        }
        return storage.open(bookName)
                .map(stream -> ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).body(new InputStreamResource(stream)))
                .orElseThrow(() -> new NotFoundException("Quellbuch", bookName));
    }
}
