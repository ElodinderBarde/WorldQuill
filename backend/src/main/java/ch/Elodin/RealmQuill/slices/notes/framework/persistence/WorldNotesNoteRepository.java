package ch.Elodin.RealmQuill.slices.notes.framework.persistence;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteKind;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorldNotesNoteRepository extends JpaRepository<WorldNotesNote, Long> {



        List<WorldNotesNote> findByUserIdAndKind(Long userId, NoteKind kind);
        Optional<WorldNotesNote> findByIdAndUser(Long id, AppUser user);

        Optional<WorldNotesNote> findByIdAndUserId(Long id, Long userId);

        List<WorldNotesNote> findByFolderAndUserId(WorldNotesFolder folder, Long userId);

        List<WorldNotesNote> findAllByUser(AppUser user);

        Optional<WorldNotesNote> findFirstByTitleAndUserOrderByIdAsc(String title, AppUser user);

        List<WorldNotesNote> findByFolderIdAndUserId(Long folderId, Long userId);

}
