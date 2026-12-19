package ch.Elodin.RealmQuill.slices.foundry.adapter.web;

import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryChannel;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryCommand;

import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Push connection to the module per user. A new connection (second GM browser, reload of Foundry) replaces the
 * old one: only one Foundry executes the commands.
 */
@Component
public class SseFoundryChannel implements FoundryChannel {

    /** The module opens a new connection after this time anyway. */
    static final long CONNECTION_TIMEOUT_MS = 30L * 60L * 1000L;
    /** Shorter than the read timeout of nginx and of the module: both notice a dead connection. */
    static final long HEARTBEAT_INTERVAL_MS = 25L * 1000L;
    private static final String HEARTBEAT_COMMENT = "ping";
    private static final String COMMAND_EVENT = "command";

    private final Map<Long, SseEmitter> connections = new ConcurrentHashMap<>();

    public SseEmitter connect(long ownerId) {
        final SseEmitter emitter = new SseEmitter(CONNECTION_TIMEOUT_MS);
        final SseEmitter previous = connections.put(ownerId, emitter);
        if (previous != null) {
            previous.complete();
        }
        final Runnable remove = () -> connections.remove(ownerId, emitter);
        emitter.onCompletion(remove);
        emitter.onTimeout(remove);
        emitter.onError(error -> remove.run());
        send(emitter, "ready", Map.of("ok", true));
        return emitter;
    }

    @Override
    public boolean isOnline(long ownerId) {
        return connections.containsKey(ownerId);
    }

    @Override
    public void send(long ownerId, FoundryCommand command) {
        final SseEmitter emitter = connections.get(ownerId);
        if (emitter != null) {
            send(emitter, COMMAND_EVENT, command);
        }
    }

    @Override
    public void close(long ownerId) {
        final SseEmitter emitter = connections.remove(ownerId);
        if (emitter != null) {
            emitter.complete();
        }
    }

    @Scheduled(fixedRate = HEARTBEAT_INTERVAL_MS)
    public void heartbeat() {
        connections.values().forEach(emitter -> {
            try {
                emitter.send(SseEmitter.event().comment(HEARTBEAT_COMMENT));
            } catch (IOException | IllegalStateException e) {
                emitter.completeWithError(e);
            }
        });
    }

    private static void send(SseEmitter emitter, String event, Object data) {
        try {
            emitter.send(SseEmitter.event().name(event).data(data, MediaType.APPLICATION_JSON));
        } catch (IOException | IllegalStateException e) {
            emitter.completeWithError(e);
        }
    }
}
