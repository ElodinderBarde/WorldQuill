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
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatUnreadDTO;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Chat of a game session. The DM (user of the application) opens a room and gets a code; players join with code
 * and name and get a token. Everybody writes to all or to chosen participants; only the DM sends images.
 * The DM works either with the DM token (chat page) or with the login (*AsGameMaster, e.g. the Android app of the
 * DM): a new DM token would end the connection of the other one.
 * Membership: a participant who leaves (or whom the DM removes) frees the name; a join with the same name takes
 * the participant back. New participants see the public messages only from their join, until the DM reveals them.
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
        final ChatParticipant gameMaster = gameMasterIn(session);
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

    /** Room and participants for the DM with login (like "me", without token). */
    @Transactional(readOnly = true)
    public ChatJoinDTO roomAsGameMaster(long ownerId, long sessionId) {
        final ChatParticipant gameMaster = gameMasterOfOpen(ownerId, sessionId);
        return joinDto(null, gameMaster, gameMaster.getSession());
    }

    @Transactional(readOnly = true)
    public List<ChatMessageDTO> messagesAsGameMaster(long ownerId, long sessionId, long afterId) {
        return messagesFor(gameMasterOfOpen(ownerId, sessionId), afterId);
    }

    @Transactional
    public ChatMessageDTO sendTextAsGameMaster(long ownerId, long sessionId, String text, List<Long> recipientIds) {
        return sendTextFrom(gameMasterOfOpen(ownerId, sessionId), text, recipientIds);
    }

    @Transactional(readOnly = true)
    public StoredImage imageAsGameMaster(long ownerId, long sessionId, String imageKey) {
        return imageFor(gameMasterOfOpen(ownerId, sessionId), imageKey);
    }

    /** Participant id of the DM for the push connection with login. */
    @Transactional(readOnly = true)
    public long gameMasterParticipantId(long ownerId, long sessionId) {
        return gameMasterOfOpen(ownerId, sessionId).getId();
    }

    @Transactional
    public void markReadAsGameMaster(long ownerId, long sessionId, long lastMessageId) {
        markRead(gameMasterOfOpen(ownerId, sessionId), lastMessageId);
    }

    /**
     * Unread messages of the other participants per own open room (navigation of the DM). Counts at most MAX_PAGE
     * per room: the navigation shows only that there is something new.
     */
    @Transactional(readOnly = true)
    public List<ChatUnreadDTO> unreadOf(long ownerId) {
        return gateway.findSessionsOfOwner(ownerId).stream()
                .filter(session -> !session.isClosed())
                .map(session -> new ChatUnreadDTO(session.getId(), unreadFor(gameMasterIn(session))))
                .filter(unread -> unread.unread() > 0)
                .toList();
    }

    /**
     * Participants of an own open room, for sending a picture from any page. Works with the login, because a new
     * DM token would end the connection of an open chat page.
     */
    @Transactional(readOnly = true)
    public List<ChatParticipantDTO> participantsOf(long ownerId, long sessionId) {
        return participantDtos(ownOpenSession(ownerId, sessionId).getId());
    }

    /** Picture from any page of the DM into an own open room (login instead of token, see participantsOf). */
    @Transactional
    public ChatMessageDTO sendImageAsGameMaster(long ownerId, long sessionId, StoredImage image, String caption,
                                                List<Long> recipientIds) {
        return sendImageFrom(gameMasterOfOpen(ownerId, sessionId), image, caption, recipientIds);
    }

    /** The DM removes a player: the token stops working and the name is free; a new join starts afresh. */
    @Transactional
    public void removeParticipant(long ownerId, long sessionId, long participantId) {
        final ChatParticipant participant = playerOf(ownOpenSession(ownerId, sessionId), participantId);
        participant.setRemoved(true);
        endMembership(participant);
        notifier.accessChanged(participant.getId(), ChatAccessChange.REMOVED);
        announce(participant, participant.getName() + " wurde vom Spielleiter entfernt.");
    }

    /** The DM shows a player the public messages from before its join. */
    @Transactional
    public void revealHistory(long ownerId, long sessionId, long participantId) {
        final ChatParticipant participant = playerOf(ownOpenSession(ownerId, sessionId), participantId);
        participant.setHistoryVisible(true);
        gateway.saveParticipant(participant);
        notifier.accessChanged(participant.getId(), ChatAccessChange.HISTORY_REVEALED);
    }

    // Participants (token)

    /**
     * Join with code and name. The name of an active participant is taken; the name of a left participant takes it
     * back (with its private messages). After a removal by the DM the participant starts like a new one.
     */
    @Transactional
    public ChatJoinDTO join(String code, String name) {
        final ChatSession session = gateway.findSessionByCode(ChatTokens.normalizeCode(code))
                .filter(found -> !found.isClosed())
                .orElseThrow(() -> new IllegalArgumentException("Unbekannter oder geschlossener Code."));
        final String participantName = validText(name, MAX_NAME_LENGTH, "Name");
        final Optional<ChatParticipant> known = gateway.findParticipantByName(session.getId(), participantName);
        if (known.filter(ChatParticipant::isActive).isPresent()) {
            throw new IllegalArgumentException("Der Name " + participantName + " ist in diesem Raum vergeben.");
        }
        final ChatJoinDTO joined = known.map(this::comeBack).orElseGet(() -> newParticipant(session, participantName, false));
        notifier.publish(otherIds(session.getId(), joined.participantId()),
                systemMessage(joined.participantId(), joined.participantName() + " ist beigetreten."));
        return joined;
    }

    /** The player leaves the room: the token stops working, the name is free for a later join. */
    @Transactional
    public void leave(String token) {
        final ChatParticipant participant = participantOf(token);
        if (participant.isGameMaster()) {
            throw new IllegalArgumentException("Der Spielleiter schliesst den Raum, statt ihn zu verlassen.");
        }
        endMembership(participant);
        announce(participant, participant.getName() + " hat den Raum verlassen.");
    }

    @Transactional(readOnly = true)
    public ChatJoinDTO me(String token) {
        final ChatParticipant participant = participantOf(token);
        return joinDto(null, participant, participant.getSession());
    }

    @Transactional(readOnly = true)
    public List<ChatMessageDTO> messages(String token, long afterId) {
        return messagesFor(participantOf(token), afterId);
    }

    @Transactional
    public ChatMessageDTO sendText(String token, String text, List<Long> recipientIds) {
        return sendTextFrom(participantOf(token), text, recipientIds);
    }

    /** Highest message id that the client has shown (unread count); a smaller id changes nothing. */
    @Transactional
    public void markRead(String token, long lastMessageId) {
        markRead(participantOf(token), lastMessageId);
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

    /** The image of a message that the participant may see. */
    @Transactional(readOnly = true)
    public StoredImage image(String token, String imageKey) {
        return imageFor(participantOf(token), imageKey);
    }

    /** Participant of a valid token in an open room (for the push connection). */
    @Transactional(readOnly = true)
    public long participantId(String token) {
        return participantOf(token).getId();
    }

    private List<ChatMessageDTO> messagesFor(ChatParticipant reader, long afterId) {
        return gateway.findMessagesAfter(reader.getSession().getId(), afterId, MAX_PAGE).stream()
                .filter(message -> message.isVisibleFor(reader))
                .map(ChatInteractor::toDto)
                .toList();
    }

    private ChatMessageDTO sendTextFrom(ChatParticipant sender, String text, List<Long> recipientIds) {
        final ChatMessage message = newMessage(sender, recipientIds);
        message.setText(validText(text, MAX_TEXT_LENGTH, "Nachricht"));
        return publish(gateway.saveMessage(message));
    }

    private ChatMessageDTO sendImageFrom(ChatParticipant sender, StoredImage image, String caption, List<Long> recipientIds) {
        final ChatMessage message = newMessage(sender, recipientIds);
        message.setImageKey(imageStorage.store(image));
        if (caption != null && !caption.isBlank()) {
            message.setText(validText(caption, MAX_TEXT_LENGTH, "Bildtext"));
        }
        return publish(gateway.saveMessage(message));
    }

    private StoredImage imageFor(ChatParticipant reader, String imageKey) {
        return gateway.findMessageWithImage(reader.getSession().getId(), imageKey)
                .filter(message -> message.isVisibleFor(reader))
                .flatMap(message -> imageStorage.load(imageKey))
                .orElseThrow(() -> new ChatAccessDeniedException("Bild nicht verfuegbar."));
    }

    private void markRead(ChatParticipant reader, long lastMessageId) {
        if (lastMessageId > reader.getLastReadMessageId()) {
            reader.setLastReadMessageId(lastMessageId);
            gateway.saveParticipant(reader);
        }
    }

    private int unreadFor(ChatParticipant reader) {
        return (int) gateway.findMessagesAfter(reader.getSession().getId(), reader.getLastReadMessageId(), MAX_PAGE).stream()
                .filter(message -> !message.getSender().getId().equals(reader.getId()))
                .filter(message -> message.isVisibleFor(reader))
                .count();
    }

    private ChatJoinDTO newParticipant(ChatSession session, String name, boolean gameMaster) {
        final String token = tokens.newToken();
        final ChatParticipant participant = new ChatParticipant();
        participant.setSession(session);
        participant.setName(name);
        participant.setGameMaster(gameMaster);
        participant.setHistoryVisible(gameMaster);
        participant.setTokenHash(ChatTokens.hash(token));
        participant.setJoinedAt(clock.instant());
        return joinDto(token, gateway.saveParticipant(participant), session);
    }

    /** A left participant joins again with its name; after a removal its history starts anew. */
    private ChatJoinDTO comeBack(ChatParticipant participant) {
        if (participant.isRemoved()) {
            participant.setRemoved(false);
            participant.setHistoryVisible(false);
            participant.setJoinedAt(clock.instant());
        }
        participant.setLeftAt(null);
        final String token = tokens.newToken();
        participant.setTokenHash(ChatTokens.hash(token));
        return joinDto(token, gateway.saveParticipant(participant), participant.getSession());
    }

    /** The old token must not work any more: the hash of an unknown random token replaces it (column not null). */
    private void endMembership(ChatParticipant participant) {
        participant.setLeftAt(clock.instant());
        participant.setTokenHash(ChatTokens.hash(tokens.newToken()));
        gateway.saveParticipant(participant);
    }

    private void announce(ChatParticipant participant, String text) {
        notifier.publish(otherIds(participant.getSession().getId(), participant.getId()),
                systemMessage(participant.getId(), text));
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
                .filter(message::isVisibleFor)
                .map(ChatParticipant::getId)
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
                .filter(ChatParticipant::isActive)
                .filter(participant -> !participant.getSession().isClosed())
                .orElseThrow(() -> new ChatAccessDeniedException("Zugang abgelaufen: bitte erneut beitreten."));
    }

    private ChatParticipant playerOf(ChatSession session, long participantId) {
        return gateway.findParticipants(session.getId()).stream()
                .filter(participant -> participant.getId() == participantId && !participant.isGameMaster())
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Teilnehmer nicht in diesem Chatraum: " + participantId));
    }

    private ChatParticipant gameMasterOfOpen(long ownerId, long sessionId) {
        return gameMasterIn(ownOpenSession(ownerId, sessionId));
    }

    private ChatParticipant gameMasterIn(ChatSession session) {
        return gateway.findGameMaster(session.getId())
                .orElseThrow(() -> new IllegalStateException("Chatraum ohne Spielleiter"));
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

    private List<ChatParticipantDTO> participantDtos(long sessionId) {
        return gateway.findParticipants(sessionId).stream()
                .map(member -> new ChatParticipantDTO(member.getId(), member.getName(), member.isGameMaster(),
                        member.isHistoryVisible()))
                .toList();
    }

    private ChatJoinDTO joinDto(String token, ChatParticipant participant, ChatSession session) {
        return new ChatJoinDTO(token, participant.getId(), participant.getName(), participant.isGameMaster(),
                session.getId(), session.getName(), session.getJoinCode(), participantDtos(session.getId()));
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
