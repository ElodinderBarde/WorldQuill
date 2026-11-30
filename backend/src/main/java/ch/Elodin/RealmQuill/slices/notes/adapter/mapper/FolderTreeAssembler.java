package ch.Elodin.RealmQuill.slices.notes.adapter.mapper;

import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.FolderTreeDTO;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Builds the folder tree with the notes of each folder. Folders with an unknown parent are dropped. */
@Component
public class FolderTreeAssembler {

    private final WorldNotesFolderMapper folderMapper;

    public FolderTreeAssembler(WorldNotesFolderMapper folderMapper) {
        this.folderMapper = folderMapper;
    }

    public List<FolderTreeDTO> assemble(List<WorldNotesFolder> folders, List<WorldNotesNote> notes) {
        final Map<Long, FolderTreeDTO> nodes = new HashMap<>();
        folders.forEach(folder -> nodes.put(folder.getId(), new FolderTreeDTO(folder.getId(), folder.getName(), folder.getFactionId())));
        addNotes(nodes, notes);
        return linkChildren(nodes, folders);
    }

    private void addNotes(Map<Long, FolderTreeDTO> nodes, List<WorldNotesNote> notes) {
        for (final WorldNotesNote note : notes) {
            if (note.getFolder() == null) {
                continue;
            }
            final FolderTreeDTO node = nodes.get(note.getFolder().getId());
            if (node != null) {
                node.notes().add(folderMapper.toListDTO(note));
            }
        }
    }

    private List<FolderTreeDTO> linkChildren(Map<Long, FolderTreeDTO> nodes, List<WorldNotesFolder> folders) {
        final List<FolderTreeDTO> roots = new ArrayList<>();
        for (final WorldNotesFolder folder : folders) {
            final FolderTreeDTO node = nodes.get(folder.getId());
            if (folder.getParentFolder() == null) {
                roots.add(node);
                continue;
            }
            final FolderTreeDTO parent = nodes.get(folder.getParentFolder().getId());
            if (parent != null) {
                parent.children().add(node);
            }
        }
        return roots;
    }
}
