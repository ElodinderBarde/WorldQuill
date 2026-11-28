package ch.Elodin.RealmQuill.slices.notes.framework.persistence;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesTrashItem;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface NotesTrashRepository extends JpaRepository<NotesTrashItem, Long> {

    List<NotesTrashItem> findByUserAndDeletedAtAfterOrderByDeletedAtDesc(AppUser user, Instant after);

    Optional<NotesTrashItem> findByIdAndUser(Long id, AppUser user);

    @Modifying
    @Query("DELETE FROM NotesTrashItem t WHERE t.deletedAt < :before")
    int deleteDeletedBefore(@Param("before") Instant before);
}
