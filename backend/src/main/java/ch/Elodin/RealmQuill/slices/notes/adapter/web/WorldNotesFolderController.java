package ch.Elodin.RealmQuill.slices.notes.adapter.web;

import ch.Elodin.RealmQuill.slices.notes.adapter.mapper.FolderTreeAssembler;
import ch.Elodin.RealmQuill.slices.notes.adapter.mapper.WorldNotesFolderMapper;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesFolderInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.FolderMoveDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.FolderRenameDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.FolderWriteDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.FolderReadDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.FolderTreeDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/folders")
public class WorldNotesFolderController {

    private final WorldNotesFolderInteractor folderInteractor;
    private final WorldNotesFolderMapper mapper;
    private final FolderTreeAssembler treeAssembler;

    public WorldNotesFolderController(WorldNotesFolderInteractor folderInteractor,
                                      WorldNotesFolderMapper mapper,
                                      FolderTreeAssembler treeAssembler) {
        this.folderInteractor = folderInteractor;
        this.mapper = mapper;
        this.treeAssembler = treeAssembler;
    }

    @PostMapping
    public ResponseEntity<FolderReadDTO> create(@RequestBody FolderWriteDTO dto) {
        return ResponseEntity.ok(folderInteractor.createFolder(dto, mapper::toReadDTO));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FolderReadDTO> update(@PathVariable Long id, @RequestBody FolderWriteDTO dto) {
        return ResponseEntity.ok(folderInteractor.updateFolder(id, dto, mapper::toReadDTO));
    }

    @GetMapping
    public ResponseEntity<List<FolderReadDTO>> getAll() {
        return ResponseEntity.ok(folderInteractor.getAllFolders(mapper::toReadDTOs));
    }

    @GetMapping("/tree")
    public ResponseEntity<List<FolderTreeDTO>> getTree() {
        return ResponseEntity.ok(folderInteractor.getFolderTree(treeAssembler::assemble));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        folderInteractor.deleteFolder(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}")
    public ResponseEntity<FolderReadDTO> rename(@PathVariable Long id, @RequestBody FolderRenameDTO dto) {
        return ResponseEntity.ok(folderInteractor.renameFolder(id, dto, mapper::toReadDTO));
    }

    @PatchMapping("/{id}/parent")
    public ResponseEntity<FolderReadDTO> move(@PathVariable Long id, @RequestBody FolderMoveDTO dto) {
        return ResponseEntity.ok(folderInteractor.moveFolder(id, dto, mapper::toReadDTO));
    }
}
