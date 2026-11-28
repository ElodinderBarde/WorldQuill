package ch.Elodin.RealmQuill.slices.notes.usecase.model.trash;

import java.util.List;

/** Folders and free notes that go into the recycle bin together (multiple selection in the tree). */
public record TrashRequestDTO(List<Long> folderIds, List<Long> noteIds) {

    public TrashRequestDTO {
        folderIds = folderIds == null ? List.of() : List.copyOf(folderIds);
        noteIds = noteIds == null ? List.of() : List.copyOf(noteIds);
    }
}
