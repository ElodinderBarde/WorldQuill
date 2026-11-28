package ch.Elodin.RealmQuill.slices.notes.usecase.model.trash;

import java.util.List;

/** Snapshot of a folder with all sub-folders and notes in the recycle bin. */
public record TrashedFolder(String name, Long categoryId, List<TrashedFolder> children, List<TrashedNote> notes) {

    public int noteCount() {
        return notes.size() + children.stream().mapToInt(TrashedFolder::noteCount).sum();
    }
}
