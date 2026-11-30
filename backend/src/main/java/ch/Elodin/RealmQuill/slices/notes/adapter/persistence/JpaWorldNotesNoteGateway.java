package ch.Elodin.RealmQuill.slices.notes.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteKind;
import org.springframework.data.domain.PageRequest;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.framework.persistence.WorldNotesNoteRepository;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesNoteGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaWorldNotesNoteGateway extends JpaEntityGateway<WorldNotesNote, Long>
        implements WorldNotesNoteGateway {

    private final WorldNotesNoteRepository repository;

    public JpaWorldNotesNoteGateway(WorldNotesNoteRepository repository) {
        super(repository, WorldNotesNote.class);
        this.repository = repository;
    }

    @Override
    public List<WorldNotesNote> findFreeNotesByUserId(Long userId) {
        return repository.findByUserIdAndKind(userId, NoteKind.FREE);
    }

    @Override
    public Optional<WorldNotesNote> findByIdAndUser(Long id, AppUser user) {
        return repository.findByIdAndUser(id, user);
    }

    @Override
    public Optional<WorldNotesNote> findByIdAndUserId(Long id, Long userId) {
        return repository.findByIdAndUserId(id, userId);
    }

    @Override
    public List<WorldNotesNote> findByFolderAndUserId(WorldNotesFolder folder, Long userId) {
        return repository.findByFolderAndUserId(folder, userId);
    }

    @Override
    public List<WorldNotesNote> findAllByUser(AppUser user) {
        return repository.findAllByUser(user);
    }

    @Override
    public Optional<WorldNotesNote> findByTitleAndUser(String title, AppUser user) {
        return repository.findFirstByTitleAndUserOrderByIdAsc(title, user);
    }

    @Override
    public List<WorldNotesNote> findBacklinks(Long userId, Long noteId, String title) {
        return repository.findBacklinks(userId, noteId, title);
    }

    @Override
    public List<WorldNotesNote> search(Long userId, String text, int maxResults) {
        return repository.search(userId, text, PageRequest.of(0, maxResults));
    }
}
