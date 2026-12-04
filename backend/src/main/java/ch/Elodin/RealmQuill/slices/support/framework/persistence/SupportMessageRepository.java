package ch.Elodin.RealmQuill.slices.support.framework.persistence;

import ch.Elodin.RealmQuill.slices.support.entity.SupportMessage;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportConversationDTO;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface SupportMessageRepository extends JpaRepository<SupportMessage, Long> {

    // The author name is part of every message; the graph avoids one query per message.
    @EntityGraph(attributePaths = "author")
    List<SupportMessage> findByUserIdOrderByIdDesc(Long userId, Pageable page);

    @Query("""
            SELECT new ch.Elodin.RealmQuill.slices.support.usecase.model.SupportConversationDTO(
                u.id, u.username, MAX(m.createdAt),
                SUM(CASE WHEN m.fromAdmin = false AND m.readAt IS NULL THEN 1L ELSE 0L END))
            FROM SupportMessage m JOIN AppUser u ON u.id = m.userId
            GROUP BY u.id, u.username
            ORDER BY MAX(m.createdAt) DESC""")
    List<SupportConversationDTO> conversations();

    @Modifying
    @Query("""
            UPDATE SupportMessage m SET m.readAt = :readAt
            WHERE m.userId = :userId AND m.fromAdmin = :fromAdmin AND m.readAt IS NULL""")
    void markRead(@Param("userId") Long userId, @Param("fromAdmin") boolean fromAdmin, @Param("readAt") Instant readAt);

    long countByUserIdAndFromAdminTrueAndReadAtIsNull(Long userId);

    long countByFromAdminFalseAndReadAtIsNull();
}
