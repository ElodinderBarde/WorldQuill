package ch.Elodin.RealmQuill.core.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;

/** Lookup table that all users share: also DELETE /{id} for the admin. */
public abstract class SharedListController<T, ID> extends LookupController<T, ID> {

    private final LookupInteractor<T, ID> lookupInteractor;

    protected SharedListController(LookupInteractor<T, ID> lookupInteractor) {
        super(lookupInteractor);
        this.lookupInteractor = lookupInteractor;
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(@PathVariable ID id) {
        lookupInteractor.remove(id);
        return ResponseEntity.noContent().build();
    }
}
