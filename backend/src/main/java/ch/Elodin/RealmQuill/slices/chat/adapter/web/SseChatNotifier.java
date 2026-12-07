package ch.Elodin.RealmQuill.slices.chat.adapter.web;

import ch.Elodin.RealmQuill.slices.chat.usecase.ChatAccessChange;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatNotifier;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatMessageDTO;

import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Open push connections per participant (a phone and a tablet of the same player are two connections).
 * A broken connection is removed; the client opens a new one and loads the missed messages by id.
 */
@Component
public class SseChatNotifier implements ChatNotifier {

    /** The browser opens a new connection after this time anyway (EventSource reconnects by itself). */
    static final long CONNECTION_TIMEOUT_MS = 30L * 60L * 1000L;
    private static final String MESSAGE_EVENT = "message";
    /** Shorter than the read timeout of the clients: a phone notices a dead connection and connects again. */
    static final long HEARTBEAT_INTERVAL_MS = 25L * 1000L;
    private static final String HEARTBEAT_COMMENT = "ping";
    /** The event name carries the information; the data only makes it a complete SSE event. */
    private static final String ACCESS_EVENT_DATA = "ok";

    private final Map<Long, List<SseEmitter>> connections = new ConcurrentHashMap<>();

    public SseEmitter connect(long participantId) {
        final SseEmitter emitter = new SseEmitter(CONNECTION_TIMEOUT_MS);
        final List<SseEmitter> list = connections.computeIfAbsent(participantId, id -> new CopyOnWriteArrayList<>());
        list.add(emitter);
        final Runnable remove = () -> list.remove(emitter);
        emitter.onCompletion(remove);
        emitter.onTimeout(remove);
        emitter.onError(error -> remove.run());
        send(emitter, "ready", "ok");
        return emitter;
    }

    /**
     * Sends after the commit of the running transaction: a client that reacts at once (loads the participants,
     * the image) must find the new data.
     */
    @Override
    public void publish(Collection<Long> participantIds, ChatMessageDTO message) {
        final List<Long> audience = List.copyOf(participantIds);
        afterCommit(() -> audience.forEach(id -> connections.getOrDefault(id, List.of())
                .forEach(emitter -> send(emitter, MESSAGE_EVENT, message))));
    }

    /** Event "removed" ends the connections of the participant; event "history" asks the client to load all again. */
    @Override
    public void accessChanged(long participantId, ChatAccessChange change) {
        afterCommit(() -> {
            final List<SseEmitter> list = connections.getOrDefault(participantId, List.of());
            list.forEach(emitter -> send(emitter, change.eventName(), ACCESS_EVENT_DATA));
            if (change == ChatAccessChange.REMOVED) {
                list.forEach(SseEmitter::complete);
                connections.remove(participantId);
            }
        });
    }

    private static void afterCommit(Runnable push) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    push.run();
                }
            });
        } else {
            push.run();
        }
    }

    /** SSE comment line: clients ignore it, but it keeps the connection alive and shows that it still works. */
    @Scheduled(fixedRate = HEARTBEAT_INTERVAL_MS)
    public void heartbeat() {
        connections.values().forEach(list -> list.forEach(emitter -> {
            try {
                emitter.send(SseEmitter.event().comment(HEARTBEAT_COMMENT));
            } catch (IOException | IllegalStateException e) {
                emitter.completeWithError(e);
            }
        }));
    }

    private static void send(SseEmitter emitter, String event, Object data) {
        try {
            emitter.send(SseEmitter.event().name(event).data(data, MediaType.APPLICATION_JSON));
        } catch (IOException | IllegalStateException e) {
            emitter.completeWithError(e);
        }
    }
}
