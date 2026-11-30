package ch.Elodin.RealmQuill.core.usecase.notes;

/** Port to the notes slice: stores the note text of an entity. */
public interface EntityNoteWriter {

    /**
     * Saves the text in the note with the given id, or in a new note of the current user when noteId is null.
     * @return id of the note; null when there was no note and the text is empty
     */
    Long save(Long noteId, String title, String content);

    /** Deletes the note of an entity that is deleted (nothing happens for null). */
    void delete(Long noteId);
}
