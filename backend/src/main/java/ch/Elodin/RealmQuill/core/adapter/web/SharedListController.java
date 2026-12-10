package ch.Elodin.RealmQuill.core.adapter.web;

import ch.Elodin.RealmQuill.core.entity.SharedListEntry;
import ch.Elodin.RealmQuill.core.usecase.lookup.HiddenRequest;
import ch.Elodin.RealmQuill.core.usecase.lookup.SharedListAdminEntryDTO;
import ch.Elodin.RealmQuill.core.usecase.lookup.SharedListInteractor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

/**
 * Lookup table that all users share. Only for the admin: GET /admin (entries with creator and hiding),
 * PUT /{id}/hidden (hide for all except the creator) and DELETE /{id}.
 */
public abstract class SharedListController<T extends SharedListEntry> extends LookupController<T, Integer> {

    private final SharedListInteractor<T> sharedListInteractor;

    protected SharedListController(SharedListInteractor<T> sharedListInteractor) {
        super(sharedListInteractor);
        this.sharedListInteractor = sharedListInteractor;
    }

    @GetMapping("/admin")
    public List<SharedListAdminEntryDTO<T>> adminEntries() {
        return sharedListInteractor.adminEntries();
    }

    @PutMapping("/{id}/hidden")
    public ResponseEntity<Void> setHidden(@PathVariable int id, @RequestBody HiddenRequest request) {
        sharedListInteractor.setHidden(id, request.hidden());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(@PathVariable Integer id) {
        sharedListInteractor.remove(id);
        return ResponseEntity.noContent().build();
    }
}
