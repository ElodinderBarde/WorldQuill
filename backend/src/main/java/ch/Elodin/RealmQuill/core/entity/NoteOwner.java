package ch.Elodin.RealmQuill.core.entity;

/**
 * Entity with an own note (shop, NPC, quest, clan, city, village). The text lives in the notes
 * (worldnotes_note); the entity keeps only the id of its note.
 */
public interface NoteOwner {

    Long getNoteId();

    void setNoteId(Long noteId);

    /** Updates the note text that the entity holds in memory after the note was saved. */
    void setNoteText(String noteText);

    /** Title of the note, normally the name of the entity. */
    String noteTitle();
}
