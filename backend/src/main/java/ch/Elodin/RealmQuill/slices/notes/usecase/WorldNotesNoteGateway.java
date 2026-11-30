package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;

import java.util.List;
import java.util.Optional;

public interface WorldNotesNoteGateway extends EntityGateway<WorldNotesNote, Long> {

    /** Notes of the folder tree; notes of entities (kind ENTITY) are not included. */
    List<WorldNotesNote> findFreeNotesByUserId(Long userId);

    Optional<WorldNotesNote> findByIdAndUser(Long id, AppUser user);

    Optional<WorldNotesNote> findByIdAndUserId(Long id, Long userId);

    List<WorldNotesNote> findByFolderAndUserId(WorldNotesFolder folder, Long userId);

    List<WorldNotesNote> findAllByUser(AppUser user);

    /** First note with this title (titles are not unique, e.g. an NPC and a free note with the same name). */
    Optional<WorldNotesNote> findByTitleAndUser(String title, AppUser user);

    /** Notes of the user that link to the note with [[title]]. */
    List<WorldNotesNote> findBacklinks(Long userId, Long noteId, String title);

    /** At most maxResults notes whose title or text contains the text. */
    List<WorldNotesNote> search(Long userId, String text, int maxResults);
}
