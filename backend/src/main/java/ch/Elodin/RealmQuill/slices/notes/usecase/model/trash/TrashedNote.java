package ch.Elodin.RealmQuill.slices.notes.usecase.model.trash;

/** Snapshot of a free note in the recycle bin. */
public record TrashedNote(String title, String content, Long categoryId) {
}
