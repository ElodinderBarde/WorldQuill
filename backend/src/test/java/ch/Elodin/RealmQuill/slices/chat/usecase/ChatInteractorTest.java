package ch.Elodin.RealmQuill.slices.chat.usecase;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatMessage;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatParticipant;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatSession;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatJoinDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatMessageDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatParticipantDTO;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ChatInteractorTest {

    private static final long OWNER = 7L;

    /** Chat tables in memory. */
    private static final class MemoryGateway implements ChatGateway {
        final List<ChatSession> sessions = new ArrayList<>();
        final List<ChatParticipant> participants = new ArrayList<>();
        final List<ChatMessage> messages = new ArrayList<>();

        @Override public ChatSession saveSession(ChatSession session) {
            if (session.getId() == null) { session.setId((long) sessions.size() + 1); sessions.add(session); }
            return session;
        }
        @Override public Optional<ChatSession> findSessionByCode(String code) {
            return sessions.stream().filter(s -> s.getJoinCode().equals(code)).findFirst();
        }
        @Override public Optional<ChatSession> findSessionOfOwner(long id, long ownerId) {
            return sessions.stream().filter(s -> s.getId() == id && s.getOwnerId() == ownerId).findFirst();
        }
        @Override public List<ChatSession> findSessionsOfOwner(long ownerId) {
            return sessions.stream().filter(s -> s.getOwnerId() == ownerId).toList();
        }
        @Override public ChatParticipant saveParticipant(ChatParticipant participant) {
            if (participant.getId() == null) { participant.setId((long) participants.size() + 1); participants.add(participant); }
            return participant;
        }
        @Override public Optional<ChatParticipant> findParticipantByTokenHash(String hash) {
            return participants.stream().filter(p -> p.getTokenHash().equals(hash)).findFirst();
        }
        @Override public List<ChatParticipant> findParticipants(long sessionId) {
            return participants.stream().filter(p -> p.getSession().getId() == sessionId && p.isActive()).toList();
        }
        @Override public Optional<ChatParticipant> findParticipantByName(long sessionId, String name) {
            return participants.stream()
                    .filter(p -> p.getSession().getId() == sessionId && p.getName().equalsIgnoreCase(name)).findFirst();
        }
        @Override public Optional<ChatParticipant> findGameMaster(long sessionId) {
            return findParticipants(sessionId).stream().filter(ChatParticipant::isGameMaster).findFirst();
        }
        @Override public ChatMessage saveMessage(ChatMessage message) {
            message.setId((long) messages.size() + 1);
            messages.add(message);
            return message;
        }
        @Override public List<ChatMessage> findMessagesAfter(long sessionId, long afterId, int limit) {
            return messages.stream().filter(m -> m.getSessionId() == sessionId && m.getId() > afterId).limit(limit).toList();
        }
        @Override public Optional<ChatMessage> findMessageWithImage(long sessionId, String key) {
            return messages.stream().filter(m -> m.getSessionId() == sessionId && key.equals(m.getImageKey())).findFirst();
        }
    }

    /** Time that the test moves on, so that messages lie before or after a join. */
    private static final class StepClock extends Clock {
        private Instant now = Instant.EPOCH;
        void advance() { now = now.plus(Duration.ofMinutes(1)); }
        @Override public ZoneId getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return now; }
    }

    private final MemoryGateway gateway = new MemoryGateway();
    private final List<Collection<Long>> pushed = new ArrayList<>();
    private final List<String> accessEvents = new ArrayList<>();
    private final ImageStorage imageStorage = mock(ImageStorage.class);
    private final StepClock clock = new StepClock();
    private final ChatInteractor chat = new ChatInteractor(gateway, new ChatNotifier() {
        @Override public void publish(Collection<Long> ids, ChatMessageDTO message) { pushed.add(List.copyOf(ids)); }
        @Override public void accessChanged(long participantId, ChatAccessChange change) {
            accessEvents.add(participantId + ":" + change.eventName());
        }
    }, imageStorage, new ChatTokens(new SecureRandom()), clock);

    private ChatJoinDTO dm;
    private ChatJoinDTO anna;
    private ChatJoinDTO bo;

    @BeforeEach
    void setUp() {
        dm = chat.openSession(OWNER, "Sitzung 12");
        anna = chat.join(dm.joinCode().toLowerCase(), " Anna ");
        bo = chat.join(dm.joinCode(), "Bo");
    }

    @Test
    void tokenIsStoredOnlyAsHash_andCodeIgnoresCase() {
        assertEquals("Anna", anna.participantName());
        assertTrue(gateway.participants.stream().noneMatch(p -> p.getTokenHash().equals(anna.token())));
        assertEquals(64, gateway.participants.getFirst().getTokenHash().length());
        assertEquals(3, chat.me(bo.token()).participants().size());
    }

    @Test
    void nameIsUniqueInTheRoom() {
        assertThrows(IllegalArgumentException.class, () -> chat.join(dm.joinCode(), "anna"));
        assertThrows(IllegalArgumentException.class, () -> chat.join("XXXXXX", "Cara"));
    }

    @Test
    void privateMessage_isSeenOnlyBySenderAndRecipient() {
        chat.sendText(dm.token(), "An alle", List.of());
        chat.sendText(dm.token(), "Nur Anna", List.of(anna.participantId()));

        assertEquals(List.of("An alle", "Nur Anna"), chat.messages(anna.token(), 0).stream().map(ChatMessageDTO::text).toList());
        assertEquals(List.of("An alle"), chat.messages(bo.token(), 0).stream().map(ChatMessageDTO::text).toList());
        assertEquals(List.of(dm.participantId(), anna.participantId()), List.copyOf(pushed.getLast()));
        assertThrows(IllegalArgumentException.class, () -> chat.sendText(anna.token(), "x", List.of(999L)));
    }

    @Test
    void onlyTheGameMasterSendsImages_andOnlyRecipientsLoadThem() {
        when(imageStorage.store(any())).thenReturn("karte.png");
        final StoredImage map = new StoredImage(new byte[] {1, 2}, ImageType.PNG);
        when(imageStorage.load("karte.png")).thenReturn(Optional.of(map));

        assertThrows(ChatAccessDeniedException.class, () -> chat.sendImage(anna.token(), map, null, List.of()));
        chat.sendImage(dm.token(), map, "Die Höhle", List.of(bo.participantId()));

        assertEquals(map, chat.image(bo.token(), "karte.png"));
        assertThrows(ChatAccessDeniedException.class, () -> chat.image(anna.token(), "karte.png"));
    }

    @Test
    void closedRoom_and_newGameMasterToken() {
        final ChatJoinDTO again = chat.gameMasterAccess(OWNER, dm.sessionId());
        assertNotEquals(dm.token(), again.token());
        assertThrows(ChatAccessDeniedException.class, () -> chat.me(dm.token()));

        chat.closeSession(OWNER, dm.sessionId());
        assertThrows(ChatAccessDeniedException.class, () -> chat.messages(anna.token(), 0));
        assertThrows(IllegalArgumentException.class, () -> chat.join(dm.joinCode(), "Cara"));
        assertThrows(IllegalArgumentException.class, () -> chat.closeSession(OWNER + 1, dm.sessionId()));
    }

    @Test
    void gameMasterSendsImageWithLogin_withoutNewToken() {
        when(imageStorage.store(any())).thenReturn("wappen.png");
        final StoredImage crest = new StoredImage(new byte[] {3}, ImageType.PNG);

        assertEquals(List.of(dm.participantId(), anna.participantId(), bo.participantId()),
                chat.participantsOf(OWNER, dm.sessionId()).stream().map(ChatParticipantDTO::id).toList());
        final ChatMessageDTO sent = chat.sendImageAsGameMaster(OWNER, dm.sessionId(), crest, "Wappen", List.of(anna.participantId()));

        assertEquals(dm.participantId(), sent.senderId());
        assertEquals(List.of(dm.participantId(), anna.participantId()), List.copyOf(pushed.getLast()));
        // The open chat page of the DM keeps its token.
        assertEquals(3, chat.me(dm.token()).participants().size());
    }

    @Test
    void imageWithLogin_onlyIntoAnOwnOpenRoom() {
        final StoredImage crest = new StoredImage(new byte[] {3}, ImageType.PNG);

        assertThrows(IllegalArgumentException.class,
                () -> chat.sendImageAsGameMaster(OWNER + 1, dm.sessionId(), crest, null, List.of()));
        chat.closeSession(OWNER, dm.sessionId());
        assertThrows(IllegalArgumentException.class, () -> chat.participantsOf(OWNER, dm.sessionId()));
        assertThrows(IllegalArgumentException.class,
                () -> chat.sendImageAsGameMaster(OWNER, dm.sessionId(), crest, null, List.of()));
    }

    @Test
    void leavingFreesTheName_andTheSameNameComesBackWithItsPrivateMessages() {
        chat.sendText(dm.token(), "Nur Anna", List.of(anna.participantId()));
        chat.leave(anna.token());

        assertThrows(ChatAccessDeniedException.class, () -> chat.me(anna.token()));
        assertEquals(2, chat.me(bo.token()).participants().size());
        final ChatJoinDTO back = chat.join(dm.joinCode(), "ANNA");

        assertEquals(anna.participantId(), back.participantId());
        assertEquals(List.of("Nur Anna"), chat.messages(back.token(), 0).stream().map(ChatMessageDTO::text).toList());
        assertThrows(IllegalArgumentException.class, () -> chat.leave(dm.token()));
    }

    @Test
    void removedParticipant_losesAccess_andStartsAfreshWithTheSameName() {
        chat.sendText(dm.token(), "Nur Bo", List.of(bo.participantId()));
        clock.advance();
        chat.removeParticipant(OWNER, dm.sessionId(), bo.participantId());

        assertEquals(List.of(bo.participantId() + ":removed"), accessEvents);
        assertThrows(ChatAccessDeniedException.class, () -> chat.messages(bo.token(), 0));
        assertThrows(IllegalArgumentException.class,
                () -> chat.removeParticipant(OWNER, dm.sessionId(), dm.participantId()));
        assertThrows(IllegalArgumentException.class,
                () -> chat.removeParticipant(OWNER + 1, dm.sessionId(), anna.participantId()));

        final ChatJoinDTO again = chat.join(dm.joinCode(), "Bo");
        assertTrue(chat.messages(again.token(), 0).isEmpty());
    }

    @Test
    void newParticipantSeesPublicMessagesOnlyFromItsJoin_untilTheGameMasterRevealsThem() {
        chat.sendText(dm.token(), "Vorher", List.of());
        clock.advance();
        final ChatJoinDTO cara = chat.join(dm.joinCode(), "Cara");
        chat.sendText(dm.token(), "Nachher", List.of());

        assertEquals(List.of("Nachher"), chat.messages(cara.token(), 0).stream().map(ChatMessageDTO::text).toList());
        assertFalse(chat.participantsOf(OWNER, dm.sessionId()).getLast().historyVisible());

        chat.revealHistory(OWNER, dm.sessionId(), cara.participantId());

        assertEquals(List.of("Vorher", "Nachher"), chat.messages(cara.token(), 0).stream().map(ChatMessageDTO::text).toList());
        assertEquals(List.of(cara.participantId() + ":history"), accessEvents);
    }

    @Test
    void gameMaster_countsUnreadMessagesOfOthers_untilRead() {
        chat.sendText(anna.token(), "Hallo", List.of());
        chat.sendText(bo.token(), "Nur an Anna", List.of(anna.participantId()));
        final ChatMessageDTO last = chat.sendText(bo.token(), "An alle", List.of());
        chat.sendTextAsGameMaster(OWNER, dm.sessionId(), "Eigene Nachricht", List.of());

        assertEquals(2, chat.unreadOf(OWNER).getFirst().unread());
        chat.markReadAsGameMaster(OWNER, dm.sessionId(), last.id());
        assertTrue(chat.unreadOf(OWNER).isEmpty());
        chat.markRead(dm.token(), 1);
        assertTrue(chat.unreadOf(OWNER).isEmpty());
    }

    @Test
    void gameMasterChatsWithLogin_andTheTokenOfTheChatPageStaysValid() {
        chat.sendTextAsGameMaster(OWNER, dm.sessionId(), "Per App", List.of(anna.participantId()));

        assertEquals(List.of("Per App"), chat.messagesAsGameMaster(OWNER, dm.sessionId(), 0).stream().map(ChatMessageDTO::text).toList());
        assertEquals(dm.participantId(), chat.gameMasterParticipantId(OWNER, dm.sessionId()));
        assertEquals("Sitzung 12", chat.roomAsGameMaster(OWNER, dm.sessionId()).sessionName());
        assertEquals(3, chat.me(dm.token()).participants().size());
        assertThrows(IllegalArgumentException.class, () -> chat.messagesAsGameMaster(OWNER + 1, dm.sessionId(), 0));
    }
}
