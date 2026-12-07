package ch.Elodin.RealmQuill.slices.chat.usecase;

import ch.Elodin.RealmQuill.slices.chat.entity.ChatMessage;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatParticipant;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatSession;

import java.util.List;
import java.util.Optional;

/** Persistence of the chat (sessions, participants, messages). */
public interface ChatGateway {

    ChatSession saveSession(ChatSession session);

    Optional<ChatSession> findSessionByCode(String joinCode);

    Optional<ChatSession> findSessionOfOwner(long sessionId, long ownerId);

    List<ChatSession> findSessionsOfOwner(long ownerId);

    ChatParticipant saveParticipant(ChatParticipant participant);

    Optional<ChatParticipant> findParticipantByTokenHash(String tokenHash);

    /** Active participants (not left, not removed), in the order of their join. */
    List<ChatParticipant> findParticipants(long sessionId);

    /** Participant with this name, also a left one (the name compares without case). */
    Optional<ChatParticipant> findParticipantByName(long sessionId, String name);

    Optional<ChatParticipant> findGameMaster(long sessionId);

    ChatMessage saveMessage(ChatMessage message);

    /** Messages of the room with an id greater than afterId, oldest first, at most limit. */
    List<ChatMessage> findMessagesAfter(long sessionId, long afterId, int limit);

    Optional<ChatMessage> findMessageWithImage(long sessionId, String imageKey);
}
