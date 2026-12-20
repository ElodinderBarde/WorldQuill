package ch.Elodin.RealmQuill.slices.foundry.adapter.web;

import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryAccessDeniedException;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryRelayInteractor;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryClientInfo;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryResult;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.StagedFile;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;

/**
 * Module side (public path, own CORS rule for every Foundry address): access only with the token from pair,
 * in the header X-Foundry-Token. The module reads the push channel with fetch, so the token never is in a URL.
 */
@RestController
@RequestMapping("/api/foundry-relay")
public class FoundryRelayController {

    static final String TOKEN_HEADER = "X-Foundry-Token";

    private final FoundryRelayInteractor relay;
    private final SseFoundryChannel channel;

    public FoundryRelayController(FoundryRelayInteractor relay, SseFoundryChannel channel) {
        this.relay = relay;
        this.channel = channel;
    }

    public record PairRequest(String code, String world) {
    }

    /** Body { code, world }: answer { token } (the module keeps it in the browser of the GM). */
    @PostMapping("/pair")
    public Map<String, String> pair(@RequestBody PairRequest request) {
        return Map.of("token", relay.pair(request.code(), request.world()));
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(@RequestHeader(TOKEN_HEADER) String token,
                             @RequestParam(required = false) String world,
                             @RequestParam(required = false) String foundryVersion,
                             @RequestParam(required = false) String moduleVersion,
                             @RequestParam(required = false) String user,
                             @RequestParam(required = false) String foundryUrl) {
        final long ownerId = relay.ownerOfToken(token);
        relay.clientConnected(ownerId, new FoundryClientInfo(world, foundryVersion, moduleVersion, user, httpAddress(foundryUrl)));
        return channel.connect(ownerId);
    }

    /** Only an http(s) address goes to the frontend: it opens it with window.open. */
    private static String httpAddress(String url) {
        return url != null && (url.startsWith("http://") || url.startsWith("https://")) ? url : null;
    }

    @PostMapping("/results")
    public ResponseEntity<Void> result(@RequestHeader(TOKEN_HEADER) String token, @RequestBody FoundryResult result) {
        relay.result(relay.ownerOfToken(token), result);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/files/{fileId}")
    public ResponseEntity<byte[]> file(@RequestHeader(TOKEN_HEADER) String token, @PathVariable String fileId) {
        final StagedFile file = relay.stagedFile(relay.ownerOfToken(token), fileId).orElse(null);
        if (file == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .contentType(file.contentType() == null ? MediaType.APPLICATION_OCTET_STREAM : MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment")
                .body(file.bytes());
    }

    @ExceptionHandler(FoundryAccessDeniedException.class)
    public ResponseEntity<Object> denied(FoundryAccessDeniedException ex) {
        return FoundryErrors.toResponse(ex);
    }
}
