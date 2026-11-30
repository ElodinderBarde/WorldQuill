package ch.Elodin.RealmQuill.core.usecase.notes;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;

import org.springframework.stereotype.Component;

/** Writes the note of any entity with a note. The caller saves the entity afterwards (new note id). */
@Component
public class EntityNoteUpdater {

    private final EntityNoteWriter noteWriter;

    public EntityNoteUpdater(EntityNoteWriter noteWriter) {
        this.noteWriter = noteWriter;
    }

    public void write(NoteOwner owner, String content) {
        owner.setNoteId(noteWriter.save(owner.getNoteId(), owner.noteTitle(), content));
        owner.setNoteText(content);
    }

    /** The entity is deleted: its note goes too (it would stay in the search otherwise). */
    public void remove(NoteOwner owner) {
        noteWriter.delete(owner.getNoteId());
        owner.setNoteId(null);
    }
}
