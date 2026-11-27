package ch.Elodin.RealmQuill.slices.notes.adapter.web;

import ch.Elodin.RealmQuill.slices.notes.adapter.mapper.WorldNotesLinkMapper;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesLinkInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.LinkWriteDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.LinkReadDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Links of a note are a sub-resource of the note (/api/notes/{noteId}/links); one link is /api/links/{id}.
@RestController
@RequestMapping("/api")
public class WorldNotesLinkController {

    private final WorldNotesLinkInteractor linkInteractor;
    private final WorldNotesLinkMapper mapper;

    public WorldNotesLinkController(WorldNotesLinkInteractor linkInteractor, WorldNotesLinkMapper mapper) {
        this.linkInteractor = linkInteractor;
        this.mapper = mapper;
    }

    @GetMapping("/notes/{noteId}/links")
    public ResponseEntity<List<LinkReadDTO>> getAllForNote(@PathVariable Long noteId) {
        return ResponseEntity.ok(mapper.toReadDTOs(linkInteractor.getLinksForNote(noteId)));
    }

    @PostMapping("/notes/{noteId}/links")
    public ResponseEntity<LinkReadDTO> create(@PathVariable Long noteId, @RequestBody LinkWriteDTO dto) {
        return ResponseEntity.ok(mapper.toReadDTO(linkInteractor.createLink(noteId, dto)));
    }

    @PutMapping("/links/{id}")
    public ResponseEntity<LinkReadDTO> update(@PathVariable Long id, @RequestBody LinkWriteDTO dto) {
        return ResponseEntity.ok(mapper.toReadDTO(linkInteractor.updateLink(id, dto)));
    }

    @DeleteMapping("/links/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        linkInteractor.deleteLink(id);
        return ResponseEntity.noContent().build();
    }
}
