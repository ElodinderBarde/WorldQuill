package ch.Elodin.RealmQuill.slices.chat.usecase;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatMessage;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatParticipant;
import ch.Elodin.RealmQuill.slices.chat.entity.ChatSession;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatJoinDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatMessageDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatParticipantDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatSessionDTO;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Chat of a game session. The DM (user of the application) opens a room and gets a code; players join with code
 * and name and get a token. Everybody writes to all or to chosen participants; only the DM sends images.
 */
public class ChatInteractor {

    static final int MAX_NAME_LENGTH = 40;
    static final int MAX_TEXT_LENGTH = 2000;
    static final int MAX_PAGE = 200;
    static final String GAME_MASTER_NAME = "Spielleiter";
    private static final int CODE_ATTEMPTS = 20;

    private final ChatGateway gateway;
    private final ChatNotifier notifier;
    private final ImageStorage imageStorage;
    private final ChatTokens tokens;
    private final Clock clock;

    public ChatInteractor(ChatGateway gateway, ChatNotifier notifier, ImageStorage imageStorage, ChatTokens tokens,
                          Clock clock) {
        this.gateway = gateway;
        this.notifier = notifier;
        this.imageStorage = imageStorage;
        this.tokens = tokens;
        this.clock = clock;
    }

    // DM (logged in user)

    @Transactional
    public ChatJoinDTO openSession(long ownerId, String name) {
        final ChatSession session = new ChatSession();
        session.setOwnerId(ownerId);
        session.setName(validText(name, 100, "Name des Chatraums"));
        session.setJoinCode(freeCode());
        session.setCreatedAt(clock.instant());
        final ChatSession saved = gateway.saveSession(session);
        return newParticipant(saved, GAME_MASTER_NAME, true);
    }

    @Transactional(readOnly = true)
    public List<ChatSessionDTO> sessionsOf(long ownerId) {
        return gateway.findSessionsOfOwner(ownerId).stream()
                .map(session -> new ChatSessionDTO(session.getId(), session.getName(), session.getJoinCode(), session.isClosed(),
                        gateway.findParticipants(session.getId()).size(), session.getCreatedAt()))
                .toList();
    }

    /** New token for the DM of an own room (the DM page after a reload); the old token stops working. */
    @Transactional
    public ChatJoinDTO gameMasterAccess(long ownerId, long sessionId) {
        final ChatSession session = ownSession(ownerId, sessionId);
        final ChatParticipant gameMaster = gateway.findGameMaster(sessionId)
                .orElseThrow(() -> new IllegalStateException("Chatraum ohne Spielleiter"));
        final String token = tokens.newToken();
        gameMaster.setTokenHash(ChatTokens.hash(token));
        gateway.saveParticipant(gameMaster);
        return joinDto(token, gameMaster, session);
    }

    @Transactional
    public void closeSession(long ownerId, long sessionId) {
        final ChatSession session = ownSession(ownerId, sessionId);
        session.setClosed(true);
        gateway.saveSession(session);
    }

    // Participants (token)

    @Transactional
    public ChatJoinDTO join(String code, String name) {
        final ChatSession session = gateway.findSessionByCode(ChatTokens.normalizeCode(code))
                .filter(found -> !found.isClosed())
                .orElseThrow(() -> new IllegalArgumentException("Unbekannter oder geschlossener Code."));
        final String participantName = validText(name, MAX_NAME_LENGTH, "Name");
        final boolean taken = gateway.findParticipants(session.getId()).stream()
                .anyMatch(participant -> participant.getName().equalsIgnoreCase(participantName));
        if (taken) {
            throw new IllegalArgumentException("Der Name " + participantName + " ist in diesem Raum vergeben.");
        }
        final ChatJoinDTO joined = newParticipant(session, participantName, false);
        notifier.publish(otherIds(session.getId(), joined.participantId()),
                systemMessage(joined.participantId(), participantName + " ist beigetreten."));
        return joined;
    }

    @Transactional(readOnly = true)
    public ChatJoinDTO me(String token) {
        final ChatParticipant participant = participantOf(token);
        return joinDto(null, participant, participant.getSession());
    }

    @Transactional(readOnly = true)
    public List<ChatMessageDTO> messages(String token, long afterId) {
        final ChatParticipant participant = participantOf(token);
        return gateway.findMessagesAfter(participant.getSession().getId(), afterId, MAX_PAGE).stream()
                .filter(message -> message.isVisibleFor(participant.getId()))
                .map(ChatInteractor::toDto)
                .toList();
    }

    @Transactional
    public ChatMessageDTO sendText(String token, String text, List<Long> recipientIds) {
        final ChatParticipant sender = participantOf(token);
        final ChatMessage message = newMessage(sender, recipientIds);
        message.setText(validText(text, MAX_TEXT_LENGTH, "Nachricht"));
        return publish(gateway.saveMessage(message));
    }

    /** Maps, NPC pictures ...: only the DM; caption optional. */
    @Transactional
    public ChatMessageDTO sendImage(String token, StoredImage image, String caption, List<Long> recipientIds) {
        final ChatParticipant sender = participantOf(token);
        if (!sender.isGameMaster()) {
            throw new ChatAccessDeniedException("Nur der Spielleiter verschickt Bilder.");
        }
        return sendImageFrom(sender, image, caption, recipientIds);
    }

    /**
     * Participants of an own open room, for sending a picture from any page. Works with the login, because a new
     * DM token would end the connection of an open chat page.
     */
    @Transactional(readOnly = true)
    public List<ChatParticipantDTO> participantsOf(long ownerId, long sessionId) {
        final ChatSession session = ownOpenSession(ownerId, sessionId);
        return gateway.findParticipants(session.getId()).stream()
                .map(member -> new ChatParticipantDTO(member.getId(), member.getName(), member.isGameMaster()))
                .toList();
    }

    /** Picture from any page of the DM into an own open room (login instead of token, see participantsOf). */
    @Transactional
    public ChatMessageDTO sendImageAsGameMaster(long ownerId, long sessionId, StoredImage image, String caption,
                                                List<Long> recipientIds) {
        final ChatSession session = ownOpenSession(ownerId, sessionId);
        final ChatParticipant gameMaster = gateway.findGameMaster(session.getId())
                .orElseThrow(() -> new IllegalStateException("Chatraum ohne Spielleiter"));
        return sendImageFrom(gameMaster, image, caption, recipientIds);
    }

    private ChatMessageDTO sendImageFrom(ChatParticipant sender, StoredImage image, String caption, List<Long> recipientIds) {
        final ChatMessage message = newMessage(sender, recipientIds);
        message.setImageKey(imageStorage.store(image));
        if (caption != null && !caption.isBlank()) {
            message.setText(validText(caption, MAX_TEXT_LENGTH, "Bildtext"));
        }
        return publish(gateway.saveMessage(message));
    }

    /** The image of a message that the participant may see. */
    @Transactional(readOnly = true)
    public StoredImage image(String token, String imageKey) {
        final ChatParticipant participant = participantOf(token);
        return gateway.findMessageWithImage(participant.getSession().getId(), imageKey)
                .filter(message -> message.isVisibleFor(participant.getId()))
                .flatMap(message -> imageStorage.load(imageKey))
                .orElseThrow(() -> new ChatAccessDeniedException("Bild nicht verfuegbar."));
    }

    /** Participant of a valid token in an open room (for the push connection). */
    @Transactional(readOnly = true)
    public long participantId(String token) {
        return participantOf(token).getId();
    }

    private ChatJoinDTO newParticipant(ChatSession session, String name, boolean gameMaster) {
        final String token = tokens.newToken();
        final ChatParticipant participant = new ChatParticipant();
        participant.setSession(session);
        participant.setName(name);
        participant.setGameMaster(gameMaster);
        participant.setTokenHash(ChatTokens.hash(token));
        participant.setJoinedAt(clock.instant());
        return joinDto(token, gateway.saveParticipant(participant), session);
    }

    private ChatMessage newMessage(ChatParticipant sender, List<Long> recipientIds) {
        final long sessionId = sender.getSession().getId();
        final Set<Long> members = new HashSet<>(gateway.findParticipants(sessionId).stream().map(ChatParticipant::getId).toList());
        final Set<Long> recipients = new HashSet<>(recipientIds == null ? List.of() : recipientIds);
        recipients.remove(sender.getId());
        if (!members.containsAll(recipients)) {
            throw new IllegalArgumentException("Empfaenger nicht in diesem Chatraum.");
        }
        final ChatMessage message = new ChatMessage();
        message.setSessionId(sessionId);
        message.setSender(sender);
        message.setRecipientIds(recipients);
        message.setCreatedAt(clock.instant());
        return message;
    }

    private ChatMessageDTO publish(ChatMessage message) {
        final ChatMessageDTO dto = toDto(message);
        final List<Long> audience = gateway.findParticipants(message.getSessionId()).stream()
                .map(ChatParticipant::getId)
                .filter(message::isVisibleFor)
                .toList();
        notifier.publish(audience, dto);
        return dto;
    }

    private List<Long> otherIds(long sessionId, long participantId) {
        return gateway.findParticipants(sessionId).stream().map(ChatParticipant::getId)
                .filter(id -> id != participantId).toList();
    }

    /** Info "X ist beigetreten": not stored, id 0, only pushed. */
    private ChatMessageDTO systemMessage(long participantId, String text) {
        return new ChatMessageDTO(0, participantId, "", false, text, null, List.of(), clock.instant());
    }

    private ChatParticipant participantOf(String token) {
        if (token == null || token.isBlank()) {
            throw new ChatAccessDeniedException("Kein Zugang: bitte dem Chatraum beitreten.");
        }
        return gateway.findParticipantByTokenHash(ChatTokens.hash(token))
                .filter(participant -> !participant.getSession().isClosed())
                .orElseThrow(() -> new ChatAccessDeniedException("Zugang abgelaufen: bitte erneut beitreten."));
    }

    private ChatSession ownSession(long ownerId, long sessionId) {
        return gateway.findSessionOfOwner(sessionId, ownerId)
                .orElseThrow(() -> new IllegalArgumentException("Chatraum nicht gefunden: " + sessionId));
    }

    private ChatSession ownOpenSession(long ownerId, long sessionId) {
        final ChatSession session = ownSession(ownerId, sessionId);
        if (session.isClosed()) {
            throw new IllegalArgumentException("Der Chatraum ist geschlossen.");
        }
        return session;
    }

    private String freeCode() {
        for (int attempt = 0; attempt < CODE_ATTEMPTS; ++attempt) {
            final String code = tokens.newCode();
            if (gateway.findSessionByCode(code).isEmpty()) {
                return code;
            }
        }
        throw new IllegalStateException("Kein freier Code gefunden.");
    }

    private ChatJoinDTO joinDto(String token, ChatParticipant participant, ChatSession session) {
        final List<ChatParticipantDTO> participants = gateway.findParticipants(session.getId()).stream()
                .map(member -> new ChatParticipantDTO(member.getId(), member.getName(), member.isGameMaster()))
                .toList();
        return new ChatJoinDTO(token, participant.getId(), participant.getName(), participant.isGameMaster(),
                session.getId(), session.getName(), session.getJoinCode(), participants);
    }

    static ChatMessageDTO toDto(ChatMessage message) {
        return new ChatMessageDTO(message.getId(), message.getSender().getId(), message.getSender().getName(),
                message.getSender().isGameMaster(), message.getText(), message.getImageKey(),
                List.copyOf(message.getRecipientIds()), message.getCreatedAt());
    }

    static String validText(String text, int maxLength, String what) {
        final String trimmed = text == null ? "" : text.trim();
        if (trimmed.isEmpty() || trimmed.length() > maxLength) {
            throw new IllegalArgumentException(what + ": 1 bis " + maxLength + " Zeichen.");
        }
        return trimmed;
    }
}
