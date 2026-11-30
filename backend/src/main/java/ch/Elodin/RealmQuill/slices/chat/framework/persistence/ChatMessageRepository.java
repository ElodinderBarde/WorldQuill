package ch.Elodin.RealmQuill.slices.chat.framework.persistence;

import ch.Elodin.RealmQuill.slices.chat.entity.ChatMessage;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findBySessionIdAndIdGreaterThanOrderByIdAsc(Long sessionId, Long afterId, Pageable page);

    Optional<ChatMessage> findFirstBySessionIdAndImageKey(Long sessionId, String imageKey);
}
