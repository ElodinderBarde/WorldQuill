package ch.Elodin.RealmQuill.slices.notes.adapter.web;

import ch.Elodin.RealmQuill.slices.notes.usecase.NotesTrashInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.RestoredItemDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashItemDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashRequestDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** Recycle bin of the free notes and folders (24 hours). */
@RestController
@RequestMapping("/api/notes-trash")
public class NotesTrashController {

    private final NotesTrashInteractor trashInteractor;

    public NotesTrashController(NotesTrashInteractor trashInteractor) {
        this.trashInteractor = trashInteractor;
    }

    @GetMapping
    public List<TrashItemDTO> list() {
        return trashInteractor.list();
    }

    /** Body {"folderIds": [...], "noteIds": [...]}. Answer {"moved": number of new entries}. */
    @PostMapping
    public Map<String, Integer> moveToTrash(@RequestBody TrashRequestDTO request) {
        return Map.of("moved", trashInteractor.moveToTrash(request));
    }

    @PostMapping("/{id}/restore")
    public RestoredItemDTO restore(@PathVariable Long id) {
        return trashInteractor.restore(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteForever(@PathVariable Long id) {
        trashInteractor.deleteForever(id);
        return ResponseEntity.noContent().build();
    }
}
