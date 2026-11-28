package ch.Elodin.RealmQuill.slices.monster.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.monster.usecase.SourceBookStorage;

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

    public SourceBookController(SourceBookStorage storage) {
        this.storage = storage;
    }

    /** Answer { books: [names], location: folder of the files }. */
    @GetMapping
    public Map<String, Object> list() {
        return Map.of("books", List.copyOf(storage.bookNames()), "location", storage.location());
    }

    @GetMapping("/{bookName}")
    public ResponseEntity<InputStreamResource> pdf(@PathVariable String bookName) {
        return storage.open(bookName)
                .map(stream -> ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).body(new InputStreamResource(stream)))
                .orElseThrow(() -> new NotFoundException("Quellbuch", bookName));
    }
}
