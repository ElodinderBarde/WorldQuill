package ch.Elodin.RealmQuill.slices.notes.framework.persistence;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteKind;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorldNotesNoteRepository extends JpaRepository<WorldNotesNote, Long> {



        List<WorldNotesNote> findByUserIdAndKind(Long userId, NoteKind kind);

        /** Notes that contain the wiki link [[title]]. */
        @Query("SELECT n FROM WorldNotesNote n WHERE n.user.id = :userId AND n.id <> :noteId"
                + " AND n.content LIKE CONCAT('%[[', :title, ']]%') ORDER BY n.title")
        List<WorldNotesNote> findBacklinks(@Param("userId") Long userId, @Param("noteId") Long noteId,
                                           @Param("title") String title);

        /** The collation of the column is case-insensitive, so LIKE ignores upper and lower case. */
        @Query("SELECT n FROM WorldNotesNote n WHERE n.user.id = :userId"
                + " AND (n.title LIKE CONCAT('%', :text, '%') OR n.content LIKE CONCAT('%', :text, '%'))"
                + " ORDER BY n.title")
        List<WorldNotesNote> search(@Param("userId") Long userId, @Param("text") String text, Pageable limit);
        Optional<WorldNotesNote> findByIdAndUser(Long id, AppUser user);

        Optional<WorldNotesNote> findByIdAndUserId(Long id, Long userId);

        List<WorldNotesNote> findByFolderAndUserId(WorldNotesFolder folder, Long userId);

        List<WorldNotesNote> findAllByUser(AppUser user);

        Optional<WorldNotesNote> findFirstByTitleAndUserOrderByIdAsc(String title, AppUser user);

        List<WorldNotesNote> findByFolderIdAndUserId(Long folderId, Long userId);

}
