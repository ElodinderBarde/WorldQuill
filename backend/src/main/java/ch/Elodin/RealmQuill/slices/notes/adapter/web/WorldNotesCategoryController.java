package ch.Elodin.RealmQuill.slices.notes.adapter.web;

import ch.Elodin.RealmQuill.slices.notes.adapter.mapper.WorldNotesCategoryMapper;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesCategoryInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.CategoryWriteDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.CategoryReadDTO;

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

@RestController
@RequestMapping("/api/categories")
public class WorldNotesCategoryController {

    private final WorldNotesCategoryInteractor categoryInteractor;
    private final WorldNotesCategoryMapper mapper;

    public WorldNotesCategoryController(WorldNotesCategoryInteractor categoryInteractor,
                                        WorldNotesCategoryMapper mapper) {
        this.categoryInteractor = categoryInteractor;
        this.mapper = mapper;
    }

    @GetMapping
    public ResponseEntity<List<CategoryReadDTO>> getAll() {
        return ResponseEntity.ok(mapper.toReadDTOs(categoryInteractor.getAll()));
    }

    @PostMapping
    public ResponseEntity<CategoryReadDTO> create(@RequestBody CategoryWriteDTO dto) {
        return ResponseEntity.ok(mapper.toReadDTO(categoryInteractor.create(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoryReadDTO> update(@PathVariable Long id, @RequestBody CategoryWriteDTO dto) {
        return ResponseEntity.ok(mapper.toReadDTO(categoryInteractor.update(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        categoryInteractor.delete(id);
        return ResponseEntity.noContent().build();
    }
}
