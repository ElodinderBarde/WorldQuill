package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;

import java.util.List;
import java.util.Optional;

public interface WorldNotesFolderGateway extends EntityGateway<WorldNotesFolder, Long> {

    List<WorldNotesFolder> findAllByUser(AppUser user);

    /** true when the faction exists and belongs to the user (a folder may only point to an own faction). */
    boolean isOwnFaction(int factionId, long userId);

    Optional<WorldNotesFolder> findByIdAndUser(Long id, AppUser user);

    List<WorldNotesFolder> findByParentFolder(WorldNotesFolder parentFolder);

    List<WorldNotesFolder> findRootFolders(AppUser user);

    Optional<WorldNotesFolder> findByNameAndUser(String name, AppUser user);

    Optional<WorldNotesFolder> findByNameAndUserAndParentFolder(String name, AppUser user, WorldNotesFolder parentFolder);
}
