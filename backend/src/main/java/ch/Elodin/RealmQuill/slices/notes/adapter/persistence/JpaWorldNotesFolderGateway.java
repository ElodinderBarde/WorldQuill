package ch.Elodin.RealmQuill.slices.notes.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.framework.persistence.WorldNotesFolderRepository;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesFolderGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaWorldNotesFolderGateway extends JpaEntityGateway<WorldNotesFolder, Long>
        implements WorldNotesFolderGateway {

    private final WorldNotesFolderRepository repository;

    public JpaWorldNotesFolderGateway(WorldNotesFolderRepository repository) {
        super(repository, WorldNotesFolder.class);
        this.repository = repository;
    }

    @Override
    public List<WorldNotesFolder> findAllByUser(AppUser user) {
        return repository.findAllByUser(user);
    }

    @Override
    public boolean isOwnFaction(int factionId, long userId) {
        return repository.countOwnFaction(factionId, userId) > 0;
    }

    @Override
    public Optional<WorldNotesFolder> findByIdAndUser(Long id, AppUser user) {
        return repository.findByIdAndUser(id, user);
    }

    @Override
    public List<WorldNotesFolder> findByParentFolder(WorldNotesFolder parentFolder) {
        return repository.findByParentFolder(parentFolder);
    }

    @Override
    public List<WorldNotesFolder> findRootFolders(AppUser user) {
        return repository.findByUserAndParentFolderIsNullAndFactionIdIsNull(user);
    }

    @Override
    public Optional<WorldNotesFolder> findByNameAndUser(String name, AppUser user) {
        return repository.findByNameAndUser(name, user);
    }

    @Override
    public Optional<WorldNotesFolder> findByNameAndUserAndParentFolder(String name, AppUser user,
                                                                       WorldNotesFolder parentFolder) {
        return repository.findByNameAndUserAndParentFolder(name, user, parentFolder);
    }
}
