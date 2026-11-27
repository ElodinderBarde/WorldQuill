package ch.Elodin.RealmQuill.slices.notes.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.framework.persistence.WorldNotesCategoryRepository;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesCategoryGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaWorldNotesCategoryGateway extends JpaEntityGateway<WorldNotesCategory, Long>
        implements WorldNotesCategoryGateway {

    private final WorldNotesCategoryRepository repository;

    public JpaWorldNotesCategoryGateway(WorldNotesCategoryRepository repository) {
        super(repository, WorldNotesCategory.class);
        this.repository = repository;
    }

    @Override
    public List<WorldNotesCategory> findAllByUser(AppUser user) {
        return repository.findAllByUser(user);
    }

    @Override
    public Optional<WorldNotesCategory> findByIdAndUser(Long id, AppUser user) {
        return repository.findByIdAndUser(id, user);
    }

    @Override
    public Optional<WorldNotesCategory> findByNameAndUser(String name, AppUser user) {
        return repository.findByNameAndUser(name, user);
    }
}
