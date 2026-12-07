package ch.Elodin.RealmQuill.slices.chat.framework.persistence;

import ch.Elodin.RealmQuill.slices.chat.entity.ChatParticipant;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatParticipantRepository extends JpaRepository<ChatParticipant, Long> {

    @EntityGraph(attributePaths = "session", type = EntityGraph.EntityGraphType.LOAD)
    Optional<ChatParticipant> findByTokenHash(String tokenHash);

    List<ChatParticipant> findBySessionIdAndLeftAtIsNullOrderByJoinedAtAsc(Long sessionId);

    Optional<ChatParticipant> findFirstBySessionIdAndNameIgnoreCase(Long sessionId, String name);

    Optional<ChatParticipant> findFirstBySessionIdAndGameMasterTrue(Long sessionId);
}
