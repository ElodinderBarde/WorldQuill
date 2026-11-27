package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;

import java.util.List;
import java.util.Optional;

public interface WorldNotesNoteGateway extends EntityGateway<WorldNotesNote, Long> {

    List<WorldNotesNote> findByUserId(Long userId);

    Optional<WorldNotesNote> findByIdAndUser(Long id, AppUser user);

    Optional<WorldNotesNote> findByIdAndUserId(Long id, Long userId);

    List<WorldNotesNote> findByFolderAndUserId(WorldNotesFolder folder, Long userId);

    List<WorldNotesNote> findAllByUser(AppUser user);

    Optional<WorldNotesNote> findByTitleAndUser(String title, AppUser user);
}
