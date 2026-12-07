package ch.Elodin.RealmQuill.slices.notes.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.IfMatchHeader;
import ch.Elodin.RealmQuill.slices.notes.adapter.mapper.WorldNotesNoteMapper;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesNoteInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.NoteMoveDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.NoteRenameDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.NoteWriteDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteListDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteReadDTO;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
public class WorldNotesNoteController {

    private final WorldNotesNoteInteractor noteInteractor;
    private final WorldNotesNoteMapper mapper;

    public WorldNotesNoteController(WorldNotesNoteInteractor noteInteractor, WorldNotesNoteMapper mapper) {
        this.noteInteractor = noteInteractor;
        this.mapper = mapper;
    }

    @PostMapping
    public ResponseEntity<NoteReadDTO> create(@RequestBody NoteWriteDTO dto) {
        return ResponseEntity.ok(noteInteractor.create(dto, mapper::toReadDTO));
    }

    // If-Match (optional) on update and delete: version the client read; an older one gives 409.
    @PutMapping("/{id}")
    public ResponseEntity<NoteReadDTO> update(@PathVariable Long id, @RequestBody NoteWriteDTO dto,
                                              @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        return ResponseEntity.ok(noteInteractor.updateNote(id, IfMatchHeader.parse(ifMatch), dto, mapper::toReadDTO));
    }

    @GetMapping
    public ResponseEntity<List<NoteListDTO>> getAll() {
        return ResponseEntity.ok(mapper.toListDTOs(noteInteractor.getAllNotes()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<NoteReadDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(noteInteractor.getById(id, mapper::toReadDTO));
    }

    @GetMapping("/by-folder/{folderId}")
    public ResponseEntity<List<NoteListDTO>> getAllInFolder(@PathVariable Long folderId) {
        return ResponseEntity.ok(mapper.toListDTOs(noteInteractor.getAllInFolder(folderId)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        noteInteractor.delete(id, IfMatchHeader.parse(ifMatch));
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}")
    public ResponseEntity<NoteRenameDTO> rename(@PathVariable Long id, @RequestBody NoteRenameDTO dto) {
        return ResponseEntity.ok(noteInteractor.renameNote(id, dto, mapper::toNoteRenameDTO));
    }

    @PatchMapping("/{id}/folder")
    public ResponseEntity<NoteMoveDTO> move(@PathVariable Long id, @RequestBody NoteMoveDTO dto) {
        return ResponseEntity.ok(noteInteractor.moveNote(id, dto, mapper::toNoteMoveDTO));
    }

    @GetMapping("/by-title/{title}")
    public ResponseEntity<NoteReadDTO> getByTitle(@PathVariable String title) {
        return ResponseEntity.of(noteInteractor.findByTitle(title).map(mapper::toTitleSearchDTO));
    }
}
