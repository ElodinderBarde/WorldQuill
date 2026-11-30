package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteWriter;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteKind;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Notes of entities (shop, NPC, quest, clan, city, village): one note per entity, outside the folder tree. */
@Service
public class EntityNoteInteractor implements EntityNoteWriter {

    private final WorldNotesNoteGateway noteGateway;
    private final CurrentUserGateway currentUserGateway;

    public EntityNoteInteractor(WorldNotesNoteGateway noteGateway, CurrentUserGateway currentUserGateway) {
        this.noteGateway = noteGateway;
        this.currentUserGateway = currentUserGateway;
    }

    @Override
    @Transactional
    public Long save(Long noteId, String title, String content) {
        if (noteId != null) {
            final var existing = noteGateway.findById(noteId);
            if (existing.isPresent()) {
                final WorldNotesNote note = existing.get();
                note.setTitle(title);
                note.setContent(content);
                return noteGateway.save(note).getId();
            }
        }
        if (content == null || content.isBlank()) {
            return null;
        }
        return create(title, content).getId();
    }

    @Override
    @Transactional
    public void delete(Long noteId) {
        if (noteId != null) {
            noteGateway.findById(noteId).filter(note -> note.getKind() == NoteKind.ENTITY).ifPresent(noteGateway::delete);
        }
    }

    private WorldNotesNote create(String title, String content) {
        final WorldNotesNote note = new WorldNotesNote();
        note.setTitle(title);
        note.setContent(content);
        note.setKind(NoteKind.ENTITY);
        note.setUser(currentUserGateway.currentUser());
        return noteGateway.save(note);
    }
}
