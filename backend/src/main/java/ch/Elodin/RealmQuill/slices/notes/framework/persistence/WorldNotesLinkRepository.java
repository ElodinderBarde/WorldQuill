package ch.Elodin.RealmQuill.slices.notes.framework.persistence;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesLink;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorldNotesLinkRepository extends JpaRepository<WorldNotesLink, Long> {

    List<WorldNotesLink> findAllByNoteAndNote_User(WorldNotesNote note, AppUser user);

    Optional<WorldNotesLink> findByIdAndNote_User(Long id, AppUser user);
}
