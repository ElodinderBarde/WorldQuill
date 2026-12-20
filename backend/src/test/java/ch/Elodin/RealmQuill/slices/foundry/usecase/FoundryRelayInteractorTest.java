package ch.Elodin.RealmQuill.slices.foundry.usecase;

import ch.Elodin.RealmQuill.slices.foundry.entity.FoundryLink;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryClientInfo;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryCommand;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryPairingDTO;
import ch.Elodin.RealmQuill.slices.foundry.usecase.model.FoundryResult;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FoundryRelayInteractorTest {

    private static final long OWNER = 7L;
    private static final long OTHER = 8L;

    private static final class MemoryLinks implements FoundryLinkGateway {
        final List<FoundryLink> links = new ArrayList<>();

        @Override public Optional<FoundryLink> findByOwner(long ownerId) {
            return links.stream().filter(link -> link.getOwnerId() == ownerId).findFirst();
        }
        @Override public Optional<FoundryLink> findByTokenHash(String tokenHash) {
            return links.stream().filter(link -> link.getTokenHash().equals(tokenHash)).findFirst();
        }
        @Override public FoundryLink replace(FoundryLink link) {
            deleteByOwner(link.getOwnerId());
            links.add(link);
            return link;
        }
        @Override public void deleteByOwner(long ownerId) {
            links.removeIf(link -> link.getOwnerId() == ownerId);
        }
    }

    private static final class MemoryChannel implements FoundryChannel {
        final Set<Long> online = new HashSet<>();
        final List<FoundryCommand> sent = new ArrayList<>();

        @Override public boolean isOnline(long ownerId) { return online.contains(ownerId); }
        @Override public void send(long ownerId, FoundryCommand command) { sent.add(command); }
        @Override public void close(long ownerId) { online.remove(ownerId); }
    }

    private static final class MovableClock extends Clock {
        Instant now = Instant.parse("2026-12-19T20:00:00Z");

        @Override public ZoneOffset getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(java.time.ZoneId zone) { return this; }
        @Override public Instant instant() { return now; }
    }

    private MemoryLinks links;
    private MemoryChannel channel;
    private MovableClock clock;
    private FoundryRelayInteractor relay;

    @BeforeEach
    void setUp() {
        links = new MemoryLinks();
        channel = new MemoryChannel();
        clock = new MovableClock();
        relay = new FoundryRelayInteractor(links, channel, new FoundryTokens(new SecureRandom()), clock);
    }

    private String pairedToken() {
        final FoundryPairingDTO pairing = relay.newPairingCode(OWNER);
        return relay.pair(pairing.code(), "Die Welt");
    }

    @Test
    void pairingGivesATokenOfTheUserAndStoresOnlyTheHash() {
        final String token = pairedToken();

        assertEquals(OWNER, relay.ownerOfToken(token));
        assertEquals(FoundryTokens.hash(token), links.links.get(0).getTokenHash());
        assertTrue(relay.status(OWNER).linked());
        assertFalse(relay.status(OWNER).online());
    }

    @Test
    void aCodeWorksOnlyOnceAndOnlyInTime() {
        final FoundryPairingDTO first = relay.newPairingCode(OWNER);
        relay.pair(first.code().toLowerCase(), null);
        assertThrows(FoundryAccessDeniedException.class, () -> relay.pair(first.code(), null));

        final FoundryPairingDTO late = relay.newPairingCode(OWNER);
        clock.now = clock.now.plus(FoundryRelayInteractor.PAIRING_VALIDITY).plus(Duration.ofSeconds(1));
        assertThrows(FoundryAccessDeniedException.class, () -> relay.pair(late.code(), null));
    }

    @Test
    void aNewPairingMakesTheOldTokenInvalid() {
        final String old = pairedToken();
        final String fresh = pairedToken();

        assertThrows(FoundryAccessDeniedException.class, () -> relay.ownerOfToken(old));
        assertEquals(OWNER, relay.ownerOfToken(fresh));
    }

    @Test
    void aCommandGetsTheAnswerOfTheModule() throws Exception {
        pairedToken();
        channel.online.add(OWNER);
        relay.clientConnected(OWNER, new FoundryClientInfo("Welt", "12.331", "0.3.0", "GM", "http://localhost:30000"));

        final CompletableFuture<Object> answer = relay.command(OWNER, "ping", Map.of());
        final FoundryCommand sent = channel.sent.get(0);
        assertEquals("ping", sent.command());
        relay.result(OTHER, new FoundryResult(sent.requestId(), true, "falsch", null));
        assertFalse(answer.isDone());
        relay.result(OWNER, new FoundryResult(sent.requestId(), true, "pong", null));

        assertEquals("pong", answer.get());
        assertEquals("12.331", relay.status(OWNER).foundryVersion());
        assertEquals("http://localhost:30000", relay.status(OWNER).foundryUrl());
    }

    @Test
    void anErrorOfFoundryFailsTheCommand() {
        channel.online.add(OWNER);
        final CompletableFuture<Object> answer = relay.command(OWNER, "importScene", Map.of());
        relay.result(OWNER, new FoundryResult(channel.sent.get(0).requestId(), false, null, "Kein Upload"));

        final ExecutionException error = assertThrows(ExecutionException.class, answer::get);
        assertInstanceOf(FoundryCommandException.class, error.getCause());
        assertEquals("Kein Upload", error.getCause().getMessage());
    }

    @Test
    void withoutConnectionACommandFailsAtOnce() {
        assertThrows(FoundryOfflineException.class, () -> relay.command(OWNER, "ping", Map.of()));
    }

    @Test
    void stagedFilesAreOnlyForTheSameUserAndExpire() {
        final String fileId = relay.stageFile(OWNER, "karte.webp", "image/webp", new byte[] {1, 2});

        assertTrue(relay.stagedFile(OWNER, fileId).isPresent());
        assertTrue(relay.stagedFile(OTHER, fileId).isEmpty());
        clock.now = clock.now.plus(FoundryRelayInteractor.FILE_VALIDITY).plus(Duration.ofSeconds(1));
        assertTrue(relay.stagedFile(OWNER, fileId).isEmpty());
    }

    @Test
    void unlinkRemovesTheCouplingAndTheConnection() {
        final String token = pairedToken();
        channel.online.add(OWNER);

        relay.unlink(OWNER);

        assertFalse(relay.status(OWNER).linked());
        assertFalse(channel.isOnline(OWNER));
        assertThrows(FoundryAccessDeniedException.class, () -> relay.ownerOfToken(token));
    }
}
