package ch.Elodin.RealmQuill.slices.chat.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatAccessDeniedException;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatInteractor;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatJoinDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatMessageDTO;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Chat for players and DM without login (public paths): access only with the token from join.
 * The token comes in the header X-Chat-Token; only the push connection takes it as parameter (EventSource
 * cannot send headers).
 */
@RestController
@RequestMapping("/api/chat/public")
public class ChatPublicController {

    static final String TOKEN_HEADER = "X-Chat-Token";
    static final long MAX_IMAGE_BYTES = 8L * 1024L * 1024L;

    private final ChatInteractor chat;
    private final SseChatNotifier notifier;

    public ChatPublicController(ChatInteractor chat, SseChatNotifier notifier) {
        this.chat = chat;
        this.notifier = notifier;
    }

    /** Body { code, name }: answer with the token (store it on the device). */
    @PostMapping("/join")
    public ChatJoinDTO join(@RequestBody Map<String, String> request) {
        return chat.join(request.get("code"), request.get("name"));
    }

    @GetMapping("/me")
    public ChatJoinDTO me(@RequestHeader(TOKEN_HEADER) String token) {
        return chat.me(token);
    }

    @GetMapping("/messages")
    public List<ChatMessageDTO> messages(@RequestHeader(TOKEN_HEADER) String token,
                                         @RequestParam(defaultValue = "0") long after) {
        return chat.messages(token, after);
    }

    public record TextRequest(String text, List<Long> recipientIds) {
    }

    public record ReadRequest(long lastMessageId) {
    }

    /** Body { lastMessageId }: the client has shown the messages up to this id. */
    @PutMapping("/read")
    public ResponseEntity<Void> markRead(@RequestHeader(TOKEN_HEADER) String token, @RequestBody ReadRequest request) {
        chat.markRead(token, request.lastMessageId());
        return ResponseEntity.noContent().build();
    }

    /** The player leaves the room; the name is free, a later join with it takes the participant back. */
    @PostMapping("/leave")
    public ResponseEntity<Void> leave(@RequestHeader(TOKEN_HEADER) String token) {
        chat.leave(token);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/messages")
    public ChatMessageDTO send(@RequestHeader(TOKEN_HEADER) String token, @RequestBody TextRequest request) {
        return chat.sendText(token, request.text(), request.recipientIds());
    }

    /** Only the DM: image (PNG, JPEG, WebP, max. 8 MB) to all or to recipientIds (comma separated). */
    @PostMapping("/images")
    public ChatMessageDTO sendImage(@RequestHeader(TOKEN_HEADER) String token, @RequestParam("file") MultipartFile file,
                                    @RequestParam(required = false) String caption,
                                    @RequestParam(required = false) List<Long> recipientIds) {
        if (file.isEmpty() || file.getSize() > MAX_IMAGE_BYTES) {
            throw new IllegalArgumentException("Bild fehlt oder ist groesser als 8 MB.");
        }
        final ImageType type = typeOf(file.getOriginalFilename());
        try {
            return chat.sendImage(token, new StoredImage(file.getBytes(), type), caption, recipientIds);
        } catch (IOException e) {
            throw new UncheckedIOException("Upload konnte nicht gelesen werden", e);
        }
    }

    @GetMapping("/images/{key}")
    public ResponseEntity<byte[]> image(@RequestHeader(TOKEN_HEADER) String token, @PathVariable String key) {
        final StoredImage image = chat.image(token, key);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.type().mediaType())).body(image.content());
    }

    /** Push connection (Server-Sent Events): event "message" for every new visible message. */
    @GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(@RequestParam String token) {
        return notifier.connect(chat.participantId(token));
    }

    @ExceptionHandler(ChatAccessDeniedException.class)
    public ResponseEntity<Map<String, String>> denied(ChatAccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", ex.getMessage()));
    }

    // Without a token the request has no participant; the global handler would answer with 500.
    @ExceptionHandler(MissingRequestHeaderException.class)
    public ResponseEntity<Map<String, String>> withoutToken(MissingRequestHeaderException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Kein Chat-Zugang."));
    }

    private static ImageType typeOf(String fileName) {
        final String name = fileName == null ? "" : fileName.toLowerCase(Locale.ROOT);
        final String extension = name.endsWith(".jpeg") ? "jpg" : name.substring(name.lastIndexOf('.') + 1);
        return ImageType.ofFileExtension(extension)
                .orElseThrow(() -> new IllegalArgumentException("Nur PNG, JPEG, WebP oder GIF."));
    }
}
