package ch.Elodin.RealmQuill.slices.chat.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatAccessDeniedException;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatInteractor;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatJoinDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatMessageDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatParticipantDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatSessionDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatUnreadDTO;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.io.UncheckedIOException;

import java.util.List;
import java.util.Map;

/**
 * Chat rooms of the DM (logged in): open, list, get the DM token, close, manage the participants. The DM can also
 * chat with the login instead of the DM token (room, messages, stream, images): the Android app of the DM uses it,
 * so that it does not end the token of an open chat page.
 */
@RestController
@RequestMapping("/api/chat/sessions")
public class ChatSessionController {

    private final ChatInteractor chat;
    private final CurrentUserGateway currentUser;
    private final SseChatNotifier notifier;

    public ChatSessionController(ChatInteractor chat, CurrentUserGateway currentUser, SseChatNotifier notifier) {
        this.chat = chat;
        this.currentUser = currentUser;
        this.notifier = notifier;
    }

    @GetMapping
    public List<ChatSessionDTO> list() {
        return chat.sessionsOf(ownerId());
    }

    /** Unread messages per own open room (navigation); rooms without unread messages are left out. */
    @GetMapping("/unread")
    public List<ChatUnreadDTO> unread() {
        return chat.unreadOf(ownerId());
    }

    @GetMapping("/{id}/room")
    public ChatJoinDTO room(@PathVariable long id) {
        return chat.roomAsGameMaster(ownerId(), id);
    }

    @GetMapping("/{id}/messages")
    public List<ChatMessageDTO> messages(@PathVariable long id, @RequestParam(defaultValue = "0") long after) {
        return chat.messagesAsGameMaster(ownerId(), id, after);
    }

    @PostMapping("/{id}/messages")
    public ChatMessageDTO send(@PathVariable long id, @RequestBody ChatPublicController.TextRequest request) {
        return chat.sendTextAsGameMaster(ownerId(), id, request.text(), request.recipientIds());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable long id, @RequestBody ChatPublicController.ReadRequest request) {
        chat.markReadAsGameMaster(ownerId(), id, request.lastMessageId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/images/{key}")
    public ResponseEntity<byte[]> image(@PathVariable long id, @PathVariable String key) {
        final StoredImage image = chat.imageAsGameMaster(ownerId(), id, key);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.type().mediaType())).body(image.content());
    }

    /** Push connection of the DM with login (header Authorization); same events as /api/chat/public/stream. */
    @GetMapping(path = "/{id}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(@PathVariable long id) {
        return notifier.connect(chat.gameMasterParticipantId(ownerId(), id));
    }

    /** Removes a player: its access ends, the name is free; with the code it can join again as a new participant. */
    @DeleteMapping("/{id}/participants/{participantId}")
    public ResponseEntity<Void> removeParticipant(@PathVariable long id, @PathVariable long participantId) {
        chat.removeParticipant(ownerId(), id, participantId);
        return ResponseEntity.noContent().build();
    }

    /** Shows a player the public messages from before its join. */
    @PutMapping("/{id}/participants/{participantId}/history")
    public ResponseEntity<Void> revealHistory(@PathVariable long id, @PathVariable long participantId) {
        chat.revealHistory(ownerId(), id, participantId);
        return ResponseEntity.noContent().build();
    }

    /** Body { name }: new room; the answer has the code for the players and the token of the DM. */
    @PostMapping
    public ChatJoinDTO open(@RequestBody Map<String, String> request) {
        return chat.openSession(ownerId(), request.get("name"));
    }

    @PostMapping("/{id}/game-master-access")
    public ChatJoinDTO gameMasterAccess(@PathVariable long id) {
        return chat.gameMasterAccess(ownerId(), id);
    }

    /** Participants of an own open room (dialog "Bild an Chat senden"). */
    @GetMapping("/{id}/participants")
    public List<ChatParticipantDTO> participants(@PathVariable long id) {
        return chat.participantsOf(ownerId(), id);
    }

    /** Picture from any page of the DM (PNG, JPEG, WebP, max. 8 MB); recipientIds empty = to all. */
    @PostMapping("/{id}/images")
    public ChatMessageDTO sendImage(@PathVariable long id, @RequestParam("file") MultipartFile file,
                                    @RequestParam(required = false) String caption,
                                    @RequestParam(required = false) List<Long> recipientIds) {
        if (file.isEmpty() || file.getSize() > ChatPublicController.MAX_IMAGE_BYTES) {
            throw new IllegalArgumentException("Bild fehlt oder ist groesser als 8 MB.");
        }
        final ImageType type = ImageType.ofFileName(file.getOriginalFilename())
                .orElseThrow(() -> new IllegalArgumentException("Nur PNG, JPEG, WebP oder GIF."));
        try {
            return chat.sendImageAsGameMaster(ownerId(), id, new StoredImage(file.getBytes(), type), caption, recipientIds);
        } catch (IOException e) {
            throw new UncheckedIOException("Upload konnte nicht gelesen werden", e);
        }
    }

    @PutMapping("/{id}/closed")
    public ResponseEntity<Void> close(@PathVariable long id) {
        chat.closeSession(ownerId(), id);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(ChatAccessDeniedException.class)
    public ResponseEntity<Map<String, String>> denied(ChatAccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", ex.getMessage()));
    }

    private long ownerId() {
        return currentUser.currentUser().getId();
    }
}
