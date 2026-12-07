package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.slices.notes.entity.NoteKind;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashRequestDTO;

import ch.Elodin.RealmQuill.core.usecase.ExpectedVersion;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.NoteMoveDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.NoteRenameDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.NoteWriteDTO;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.function.Function;

@Service
public class WorldNotesNoteInteractor {

    // Notes without category land in the first category (former behaviour).
    private static final long FALLBACK_CATEGORY_ID = 1L;
    private static final String NOTE = "Notiz";

    private final WorldNotesNoteGateway noteGateway;
    private final WorldNotesFolderGateway folderGateway;
    private final WorldNotesCategoryGateway categoryGateway;
    private final CurrentUserGateway currentUserGateway;
    private final NotesTrashInteractor trashInteractor;

    public WorldNotesNoteInteractor(WorldNotesNoteGateway noteGateway,
                                    WorldNotesFolderGateway folderGateway,
                                    WorldNotesCategoryGateway categoryGateway,
                                    CurrentUserGateway currentUserGateway,
                                    NotesTrashInteractor trashInteractor) {
        this.noteGateway = noteGateway;
        this.folderGateway = folderGateway;
        this.categoryGateway = categoryGateway;
        this.currentUserGateway = currentUserGateway;
        this.trashInteractor = trashInteractor;
    }

    /** The presenter builds the answer inside the transaction (the links of the note are loaded lazily). */
    @Transactional
    public <R> R create(NoteWriteDTO request, Function<WorldNotesNote, R> presenter) {
        final WorldNotesNote note = new WorldNotesNote();
        note.setTitle(request.title());
        note.setContent(request.content());
        note.setUser(currentUserGateway.currentUser());
        note.setCreatedAt(Instant.now());
        note.setUpdatedAt(Instant.now());
        note.setVersion(0L);
        if (request.folderId() != null) {
            note.setFolder(folderGateway.getById(request.folderId()));
        }
        note.setCategory(request.categoryId() != null
                ? categoryGateway.getById(request.categoryId())
                : categoryGateway.findById(FALLBACK_CATEGORY_ID).orElse(null));
        return presenter.apply(noteGateway.save(note));
    }

    @Transactional
    public <R> R updateNote(Long id, ExpectedVersion expected, NoteWriteDTO request,
                            Function<WorldNotesNote, R> presenter) {
        final WorldNotesNote note = findOwnNote(id, expected);
        if (request.title() != null) {
            note.setTitle(request.title());
        }
        if (request.content() != null) {
            note.setContent(request.content());
        }
        if (request.folderId() != null) {
            note.setFolder(folderGateway.getById(request.folderId()));
        }
        if (request.categoryId() != null) {
            note.setCategory(categoryGateway.getById(request.categoryId()));
        }
        note.setUpdatedAt(Instant.now());
        return presenter.apply(noteGateway.save(note));
    }

    public List<WorldNotesNote> getAllInFolder(Long folderId) {
        final AppUser user = currentUserGateway.currentUser();
        final WorldNotesFolder folder = folderGateway.getById(folderId);
        return noteGateway.findByFolderAndUserId(folder, user.getId());
    }

    public List<WorldNotesNote> getAllNotes() {
        return noteGateway.findFreeNotesByUserId(currentUserGateway.currentUser().getId());
    }

    /** A free note goes into the recycle bin; the note of an entity (NPC, shop ...) is deleted directly. */
    @Transactional
    public void delete(Long id, ExpectedVersion expected) {
        final WorldNotesNote note = findOwnNote(id, expected);
        if (note.getKind() == NoteKind.FREE) {
            trashInteractor.moveToTrash(new TrashRequestDTO(List.of(), List.of(id)));
        } else {
            noteGateway.delete(note);
        }
    }

    /** The presenter receives the new folder of the note (null when moved to the top level). */
    @Transactional
    public <R> R moveNote(Long noteId, NoteMoveDTO request, Function<WorldNotesFolder, R> presenter) {
        final WorldNotesNote note = findOwnNote(noteId);
        note.setFolder(request.folderId() != null ? folderGateway.getById(request.folderId()) : null);
        note.setUpdatedAt(Instant.now());
        return presenter.apply(noteGateway.save(note).getFolder());
    }

    @Transactional
    public <R> R renameNote(Long noteId, NoteRenameDTO request, Function<WorldNotesNote, R> presenter) {
        final WorldNotesNote note = findOwnNote(noteId);
        if (request.title() == null || request.title().isBlank()) {
            throw new IllegalStateException("Title cannot be null or blank");
        }
        note.setTitle(request.title());
        note.setUpdatedAt(Instant.now());
        return presenter.apply(noteGateway.save(note));
    }

    @Transactional(readOnly = true)
    public <R> R getById(Long id, Function<WorldNotesNote, R> presenter) {
        return presenter.apply(findOwnNote(id));
    }

    public Optional<WorldNotesNote> findByTitle(String title) {
        return noteGateway.findByTitleAndUser(title, currentUserGateway.currentUser());
    }

    private WorldNotesNote findOwnNote(Long id) {
        return noteGateway.findByIdAndUserId(id, currentUserGateway.currentUser().getId())
                .orElseThrow(() -> new NotFoundException(noteGateway.entityName(), id));
    }

    /** Loads the note in the running transaction, so the check and the change see the same version. */
    private WorldNotesNote findOwnNote(Long id, ExpectedVersion expected) {
        final WorldNotesNote note = findOwnNote(id);
        expected.verify(NOTE, id, note.getVersion());
        return note;
    }
}
