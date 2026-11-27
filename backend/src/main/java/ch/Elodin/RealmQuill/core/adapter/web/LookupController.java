package ch.Elodin.RealmQuill.core.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

/**
 * REST endpoints of a lookup table: GET /, GET /{id}, GET /random, POST /.
 * A subclass only sets the path with @RequestMapping and passes its interactor.
 */
public abstract class LookupController<T, ID> {

    private final LookupInteractor<T, ID> lookupInteractor;

    protected LookupController(LookupInteractor<T, ID> lookupInteractor) {
        this.lookupInteractor = lookupInteractor;
    }

    @GetMapping
    public List<T> getAll() {
        return lookupInteractor.getAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<T> getById(@PathVariable ID id) {
        return ResponseEntity.of(lookupInteractor.findById(id));
    }

    @GetMapping("/random")
    public ResponseEntity<T> getRandom() {
        return ResponseEntity.of(lookupInteractor.findRandom());
    }

    @PostMapping
    public T create(@RequestBody T entity) {
        return lookupInteractor.create(entity);
    }
}
