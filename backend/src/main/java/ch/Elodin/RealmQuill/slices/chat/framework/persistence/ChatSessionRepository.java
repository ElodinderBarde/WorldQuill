package ch.Elodin.RealmQuill.slices.chat.framework.persistence;

import ch.Elodin.RealmQuill.slices.chat.entity.ChatSession;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatSessionRepository extends JpaRepository<ChatSession, Long> {

    Optional<ChatSession> findByJoinCode(String joinCode);

    Optional<ChatSession> findByIdAndOwnerId(Long id, Long ownerId);

    List<ChatSession> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}
