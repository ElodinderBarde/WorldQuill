package ch.Elodin.RealmQuill.slices.notes.adapter.mapper;

import ch.Elodin.RealmQuill.core.entity.NaturalTextOrder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.FolderTreeDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteListDTO;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Builds the folder tree with the notes of each folder. Folders with an unknown parent are dropped. Folders and notes
 * are in natural order of their names ("2. Hafen" before "11. Markt").
 */
@Component
public class FolderTreeAssembler {

    private static final Comparator<FolderTreeDTO> BY_FOLDER_NAME =
            Comparator.comparing(FolderTreeDTO::name, NaturalTextOrder.INSTANCE);
    private static final Comparator<NoteListDTO> BY_NOTE_TITLE =
            Comparator.comparing(NoteListDTO::title, NaturalTextOrder.INSTANCE);

    private final WorldNotesFolderMapper folderMapper;

    public FolderTreeAssembler(WorldNotesFolderMapper folderMapper) {
        this.folderMapper = folderMapper;
    }

    public List<FolderTreeDTO> assemble(List<WorldNotesFolder> folders, List<WorldNotesNote> notes) {
        final Map<Long, FolderTreeDTO> nodes = new HashMap<>();
        folders.forEach(folder -> nodes.put(folder.getId(), new FolderTreeDTO(folder.getId(), folder.getName(), folder.getFactionId())));
        addNotes(nodes, notes);
        final List<FolderTreeDTO> roots = linkChildren(nodes, folders);
        nodes.values().forEach(node -> {
            node.children().sort(BY_FOLDER_NAME);
            node.notes().sort(BY_NOTE_TITLE);
        });
        roots.sort(BY_FOLDER_NAME);
        return roots;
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
