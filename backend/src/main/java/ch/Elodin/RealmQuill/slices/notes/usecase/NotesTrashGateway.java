package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesTrashItem;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface NotesTrashGateway extends EntityGateway<NotesTrashItem, Long> {

    /** Entries of the user deleted after the given time, newest first. */
    List<NotesTrashItem> findByUserDeletedAfter(AppUser user, Instant after);

    Optional<NotesTrashItem> findByIdAndUser(Long id, AppUser user);

    /** Final deletion of all entries (of all users) deleted before the given time. Returns the number. */
    int deleteDeletedBefore(Instant before);
}
