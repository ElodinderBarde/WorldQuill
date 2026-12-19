package ch.Elodin.RealmQuill.slices.foundry.adapter.web;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryAccessDeniedException;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryOfflineException;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryRelayInteractor;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryPairingDTO;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryStatusDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Collections;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/** RealmQuill side (with login): coupling, state, commands to the own Foundry. */
@RestController
@RequestMapping("/api/foundry")
public class FoundryController {

    private final FoundryRelayInteractor relay;
    private final CurrentUserGateway currentUser;

    public FoundryController(FoundryRelayInteractor relay, CurrentUserGateway currentUser) {
        this.relay = relay;
        this.currentUser = currentUser;
    }

    @PostMapping("/pairing")
    public FoundryPairingDTO newPairingCode() {
        return relay.newPairingCode(ownerId());
    }

    @GetMapping("/status")
    public FoundryStatusDTO status() {
        return relay.status(ownerId());
    }

    @DeleteMapping("/link")
    public ResponseEntity<Void> unlink() {
        relay.unlink(ownerId());
        return ResponseEntity.noContent().build();
    }

    public record CommandRequest(String command, Map<String, Object> args) {
    }

    /** Body { command, args }: answer { value } of the module, or { message } with 409/422/504. */
    @PostMapping("/commands")
    public CompletableFuture<ResponseEntity<Object>> command(@RequestBody CommandRequest request) {
        return relay.command(ownerId(), request.command(), request.args())
                .handle((value, error) -> error == null
                        ? ResponseEntity.ok((Object) Collections.singletonMap("value", value))
                        : FoundryErrors.toResponse(error));
    }

    /** Picture of a map for the next command; answer { fileId }. */
    @PostMapping("/files")
    public Map<String, String> stageFile(@RequestParam("file") MultipartFile file) {
        try {
            return Map.of("fileId", relay.stageFile(ownerId(), file.getOriginalFilename(), file.getContentType(), file.getBytes()));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    @ExceptionHandler({FoundryOfflineException.class, FoundryAccessDeniedException.class})
    public ResponseEntity<Object> failed(RuntimeException ex) {
        return FoundryErrors.toResponse(ex);
    }

    private long ownerId() {
        return currentUser.currentUser().getId();
    }
}
