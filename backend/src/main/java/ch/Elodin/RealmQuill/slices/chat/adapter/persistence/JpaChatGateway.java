package ch.Elodin.RealmQuill.slices.chat.adapter.persistence;

import ch.Elodin.RealmQuill.slices.chat.entity.ChatMessage;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatParticipant;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatSession;
import ch.Elodin.RealmQuill.slices.chat.framework.persistence.ChatMessageRepository;
import ch.Elodin.RealmQuill.slices.chat.framework.persistence.ChatParticipantRepository;
import ch.Elodin.RealmQuill.slices.chat.framework.persistence.ChatSessionRepository;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatGateway;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaChatGateway implements ChatGateway {

    private final ChatSessionRepository sessions;
    private final ChatParticipantRepository participants;
    private final ChatMessageRepository messages;

    public JpaChatGateway(ChatSessionRepository sessions, ChatParticipantRepository participants,
                          ChatMessageRepository messages) {
        this.sessions = sessions;
        this.participants = participants;
        this.messages = messages;
    }

    @Override public ChatSession saveSession(ChatSession session) { return sessions.save(session); }

    @Override public Optional<ChatSession> findSessionByCode(String joinCode) { return sessions.findByJoinCode(joinCode); }

    @Override public Optional<ChatSession> findSessionOfOwner(long sessionId, long ownerId) {
        return sessions.findByIdAndOwnerId(sessionId, ownerId);
    }

    @Override public List<ChatSession> findSessionsOfOwner(long ownerId) {
        return sessions.findByOwnerIdOrderByCreatedAtDesc(ownerId);
    }

    @Override public ChatParticipant saveParticipant(ChatParticipant participant) { return participants.save(participant); }

    @Override public Optional<ChatParticipant> findParticipantByTokenHash(String tokenHash) {
        return participants.findByTokenHash(tokenHash);
    }

    @Override public List<ChatParticipant> findParticipants(long sessionId) {
        return participants.findBySessionIdAndLeftAtIsNullOrderByJoinedAtAsc(sessionId);
    }

    @Override public Optional<ChatParticipant> findParticipantByName(long sessionId, String name) {
        return participants.findFirstBySessionIdAndNameIgnoreCase(sessionId, name);
    }

    @Override public Optional<ChatParticipant> findGameMaster(long sessionId) {
        return participants.findFirstBySessionIdAndGameMasterTrue(sessionId);
    }

    @Override public ChatMessage saveMessage(ChatMessage message) { return messages.save(message); }

    @Override public List<ChatMessage> findMessagesAfter(long sessionId, long afterId, int limit) {
        return messages.findBySessionIdAndIdGreaterThanOrderByIdAsc(sessionId, afterId, PageRequest.of(0, limit));
    }

    @Override public Optional<ChatMessage> findMessageWithImage(long sessionId, String imageKey) {
        return messages.findFirstBySessionIdAndImageKey(sessionId, imageKey);
    }
}
