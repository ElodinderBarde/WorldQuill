package ch.Elodin.RealmQuill.slices.gamelog.framework.persistence;

import ch.Elodin.RealmQuill.slices.gamelog.entity.GameLogEntry;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface GameLogEntryRepository extends JpaRepository<GameLogEntry, Long> {

    @Query("SELECT e FROM GameLogEntry e WHERE (:campaignId IS NULL OR e.campaignId IS NULL OR e.campaignId = :campaignId) ORDER BY e.createdAt DESC, e.id DESC")
    List<GameLogEntry> findLatest(@Param("campaignId") Integer campaignId, Pageable page);

    @Query("SELECT e FROM GameLogEntry e WHERE (:campaignId IS NULL OR e.campaignId IS NULL OR e.campaignId = :campaignId) AND e.createdAt >= :since")
    List<GameLogEntry> findSince(@Param("campaignId") Integer campaignId, @Param("since") Instant since);
}
