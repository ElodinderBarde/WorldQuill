package ch.Elodin.RealmQuill.slices.foundry.usecase;

import ch.Elodin.RealmQuill.slices.foundry.entity.FoundryLink;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryClientInfo;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryCommand;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryPairingDTO;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryResult;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryStatusDTO;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.StagedFile;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

/**
 * Relay between RealmQuill and the module "RealmQuill Bridge" in Foundry. The module connects from the browser of
 * the GM to RealmQuill (push channel); RealmQuill does not need to reach Foundry. Coupling codes, open commands and
 * staged files live only in memory: a restart of the backend ends them, the stored coupling stays.
 */
public class FoundryRelayInteractor {

    static final Duration PAIRING_VALIDITY = Duration.ofMinutes(10);
    /** The import of a big map (upload of the picture, many walls) takes some seconds in Foundry. */
    static final Duration COMMAND_TIMEOUT = Duration.ofSeconds(60);
    static final Duration FILE_VALIDITY = Duration.ofMinutes(10);

    private record Pairing(long ownerId, Instant expiresAt) {
    }

    private record PendingCommand(long ownerId, CompletableFuture<Object> answer) {
    }

    private final FoundryLinkGateway links;
    private final FoundryChannel channel;
    private final FoundryTokens tokens;
    private final Clock clock;
    private final Map<String, Pairing> pairings = new ConcurrentHashMap<>();
    private final Map<String, PendingCommand> pending = new ConcurrentHashMap<>();
    private final Map<String, StagedFile> files = new ConcurrentHashMap<>();
    private final Map<Long, FoundryClientInfo> clients = new ConcurrentHashMap<>();

    public FoundryRelayInteractor(FoundryLinkGateway links, FoundryChannel channel, FoundryTokens tokens, Clock clock) {
        this.links = links;
        this.channel = channel;
        this.tokens = tokens;
        this.clock = clock;
    }

    /** New coupling code for the user; an older open code of the user stays valid until it expires. */
    public FoundryPairingDTO newPairingCode(long ownerId) {
        removeExpired();
        final String code = tokens.newCode();
        final Instant expiresAt = clock.instant().plus(PAIRING_VALIDITY);
        pairings.put(code, new Pairing(ownerId, expiresAt));
        return new FoundryPairingDTO(code, expiresAt);
    }

    /** The module sends the code once; answer: its token. A code works only once. */
    public String pair(String code, String world) {
        removeExpired();
        final Pairing pairing = pairings.remove(FoundryTokens.normalizeCode(code));
        if (pairing == null) {
            throw new FoundryAccessDeniedException();
        }
        final String token = tokens.newToken();
        final FoundryLink link = new FoundryLink();
        link.setOwnerId(pairing.ownerId());
        link.setTokenHash(FoundryTokens.hash(token));
        link.setWorld(world == null ? null : world.strip());
        link.setLinkedAt(clock.instant());
        channel.close(pairing.ownerId());
        links.replace(link);
        return token;
    }

    /** User of the module token. */
    public long ownerOfToken(String token) {
        if (token == null || token.isBlank()) {
            throw new FoundryAccessDeniedException();
        }
        return links.findByTokenHash(FoundryTokens.hash(token))
                .map(FoundryLink::getOwnerId)
                .orElseThrow(FoundryAccessDeniedException::new);
    }

    public void clientConnected(long ownerId, FoundryClientInfo info) {
        clients.put(ownerId, info);
    }

    public FoundryStatusDTO status(long ownerId) {
        final Optional<FoundryLink> link = links.findByOwner(ownerId);
        if (link.isEmpty()) {
            return new FoundryStatusDTO(false, false, null, null, null, null, null, null);
        }
        final boolean online = channel.isOnline(ownerId);
        final FoundryClientInfo info = online ? clients.get(ownerId) : null;
        return new FoundryStatusDTO(true, online,
                info != null && info.world() != null ? info.world() : link.get().getWorld(),
                link.get().getLinkedAt(),
                info == null ? null : info.foundryVersion(),
                info == null ? null : info.moduleVersion(),
                info == null ? null : info.user(),
                info == null ? null : info.foundryUrl());
    }

    public void unlink(long ownerId) {
        links.deleteByOwner(ownerId);
        channel.close(ownerId);
        clients.remove(ownerId);
    }

    /** Sends a command to the Foundry of the user; the future completes with the answer of the module. */
    public CompletableFuture<Object> command(long ownerId, String command, Map<String, Object> args) {
        if (!channel.isOnline(ownerId)) {
            throw new FoundryOfflineException();
        }
        final String requestId = tokens.newRequestId();
        final CompletableFuture<Object> answer = new CompletableFuture<>();
        pending.put(requestId, new PendingCommand(ownerId, answer));
        answer.orTimeout(COMMAND_TIMEOUT.toMillis(), TimeUnit.MILLISECONDS)
                .whenComplete((value, error) -> pending.remove(requestId));
        channel.send(ownerId, new FoundryCommand(requestId, command, args == null ? Map.of() : args));
        return answer;
    }

    /** Answer of the module; an answer for a command of another user or a finished command is ignored. */
    public void result(long ownerId, FoundryResult result) {
        final PendingCommand command = result.requestId() == null ? null : pending.get(result.requestId());
        if (command == null || command.ownerId() != ownerId) {
            return;
        }
        if (result.ok()) {
            command.answer().complete(result.value());
        } else {
            command.answer().completeExceptionally(new FoundryCommandException(result.error()));
        }
    }

    /** Keeps a file for the module; answer: its id for the command. */
    public String stageFile(long ownerId, String fileName, String contentType, byte[] bytes) {
        removeExpired();
        final String fileId = tokens.newRequestId();
        files.put(fileId, new StagedFile(ownerId, fileName, contentType, bytes, clock.instant().plus(FILE_VALIDITY)));
        return fileId;
    }

    /** File for the module of the same user. */
    public Optional<StagedFile> stagedFile(long ownerId, String fileId) {
        removeExpired();
        return Optional.ofNullable(files.get(fileId)).filter(file -> file.ownerId() == ownerId);
    }

    private void removeExpired() {
        final Instant now = clock.instant();
        pairings.values().removeIf(pairing -> pairing.expiresAt().isBefore(now));
        files.values().removeIf(file -> file.expiresAt().isBefore(now));
    }
}
