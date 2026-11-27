package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;

import java.util.List;
import java.util.Optional;

public interface WorldNotesCategoryGateway extends EntityGateway<WorldNotesCategory, Long> {

    List<WorldNotesCategory> findAllByUser(AppUser user);

    Optional<WorldNotesCategory> findByIdAndUser(Long id, AppUser user);

    Optional<WorldNotesCategory> findByNameAndUser(String name, AppUser user);
}
