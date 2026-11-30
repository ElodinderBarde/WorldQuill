package ch.Elodin.RealmQuill.slices.notes.framework.persistence;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorldNotesFolderRepository extends JpaRepository<WorldNotesFolder, Long> {

    // Alle Folder eines Users
    // Native: the notes slice has no entity of the faction (World slice).
    @org.springframework.data.jpa.repository.Query(nativeQuery = true,
            value = "SELECT COUNT(*) FROM faction WHERE id = :factionId AND owner_id = :userId")
    long countOwnFaction(@org.springframework.data.repository.query.Param("factionId") int factionId,
                         @org.springframework.data.repository.query.Param("userId") long userId);

    List<WorldNotesFolder> findAllByUser(AppUser user);


    // Single Folder eines Users
    Optional<WorldNotesFolder> findByIdAndUser(Long id, AppUser user);

    // Kinder eines Parent-Folders
    List<WorldNotesFolder> findByParentFolder(WorldNotesFolder parentFolder);

    // Root-Folder (parentFolder IS NULL)
    List<WorldNotesFolder> findByUserAndParentFolderIsNull(AppUser user);

    // Root folder of the user: without parent and not a top folder of a faction.
    List<WorldNotesFolder> findByUserAndParentFolderIsNullAndFactionIdIsNull(AppUser user);

    // Optional: Name-Suche pro User
    Optional<WorldNotesFolder> findByNameAndUser(String name, AppUser user);

    Optional<WorldNotesFolder> findByNameAndUserAndParentFolder(
            String name, AppUser user, WorldNotesFolder parentFolder);


}
