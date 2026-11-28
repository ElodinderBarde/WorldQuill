package ch.Elodin.RealmQuill.slices.notes.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesTrashItem;
import ch.Elodin.RealmQuill.slices.notes.framework.persistence.NotesTrashRepository;
import ch.Elodin.RealmQuill.slices.notes.usecase.NotesTrashGateway;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Component
public class JpaNotesTrashGateway extends JpaEntityGateway<NotesTrashItem, Long> implements NotesTrashGateway {

    private final NotesTrashRepository repository;

    public JpaNotesTrashGateway(NotesTrashRepository repository) {
        super(repository, NotesTrashItem.class);
        this.repository = repository;
    }

    @Override
    public List<NotesTrashItem> findByUserDeletedAfter(AppUser user, Instant after) {
        return repository.findByUserAndDeletedAtAfterOrderByDeletedAtDesc(user, after);
    }

    @Override
    public Optional<NotesTrashItem> findByIdAndUser(Long id, AppUser user) {
        return repository.findByIdAndUser(id, user);
    }

    @Override
    public int deleteDeletedBefore(Instant before) {
        return repository.deleteDeletedBefore(before);
    }
}
