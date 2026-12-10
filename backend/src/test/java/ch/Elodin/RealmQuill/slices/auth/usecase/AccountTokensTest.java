package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AccountToken;
import ch.Elodin.RealmQuill.slices.auth.entity.AccountTokenPurpose;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AccountTokensTest {

    private static final Instant NOW = Instant.parse("2026-12-09T12:00:00Z");
    private static final Duration VALIDITY = Duration.ofMinutes(30);
    private static final Long USER_ID = 7L;
    private static final AccountTokenPurpose RESET = AccountTokenPurpose.PASSWORD_RESET;

    private InMemoryAccountTokenGateway gateway;
    private AppUser user;

    @BeforeEach
    void setUp() {
        gateway = new InMemoryAccountTokenGateway();
        user = AppUser.builder().id(USER_ID).build();
    }

    private AccountTokens tokensAt(Instant now) {
        return new AccountTokens(gateway, Clock.fixed(now, ZoneOffset.UTC));
    }

    @Test
    void storesOnlyTheHashOfTheToken() {
        final String rawToken = tokensAt(NOW).issue(user, RESET, VALIDITY);

        final AccountToken stored = gateway.findAll().getFirst();
        assertNotEquals(rawToken, stored.getTokenHash());
        assertEquals(AccountTokens.hash(rawToken), stored.getTokenHash());
        assertEquals(NOW.plus(VALIDITY), stored.getExpiresAt());
    }

    @Test
    void validTokenGivesTheUserAndWorksOnlyOnce() {
        final String rawToken = tokensAt(NOW).issue(user, RESET, VALIDITY);
        final AccountTokens tokens = tokensAt(NOW.plusSeconds(60));

        assertEquals(USER_ID, tokens.redeem(rawToken, RESET));
        assertThrows(IllegalArgumentException.class, () -> tokens.redeem(rawToken, RESET));
    }

    @Test
    void expiredTokenIsRefused() {
        final String rawToken = tokensAt(NOW).issue(user, RESET, VALIDITY);

        assertThrows(IllegalArgumentException.class,
                () -> tokensAt(NOW.plus(VALIDITY)).redeem(rawToken, RESET));
    }

    @Test
    void tokenOfOtherPurposeIsRefused() {
        final String rawToken = tokensAt(NOW).issue(user, AccountTokenPurpose.EMAIL_CONFIRMATION, VALIDITY);

        assertThrows(IllegalArgumentException.class, () -> tokensAt(NOW).redeem(rawToken, RESET));
    }

    @Test
    void unknownOrEmptyTokenIsRefused() {
        final AccountTokens tokens = tokensAt(NOW);

        assertThrows(IllegalArgumentException.class, () -> tokens.redeem("unbekannt", RESET));
        assertThrows(IllegalArgumentException.class, () -> tokens.redeem("", RESET));
        assertThrows(IllegalArgumentException.class, () -> tokens.redeem(null, RESET));
    }

    @Test
    void newTokenReplacesTheOlderOne() {
        final String olderToken = tokensAt(NOW).issue(user, RESET, VALIDITY);
        final String newerToken = tokensAt(NOW.plusSeconds(1)).issue(user, RESET, VALIDITY);

        assertEquals(1, gateway.findAll().size());
        assertThrows(IllegalArgumentException.class, () -> tokensAt(NOW).redeem(olderToken, RESET));
        assertEquals(USER_ID, tokensAt(NOW).redeem(newerToken, RESET));
    }

    @Test
    void repeatedRequestIsRecognisedWithinTheInterval() {
        tokensAt(NOW).issue(user, RESET, VALIDITY);

        assertTrue(tokensAt(NOW.plusSeconds(1)).issuedRecently(user, RESET));
        assertFalse(tokensAt(NOW.plus(AccountTokens.REQUEST_INTERVAL)).issuedRecently(user, RESET));
    }
}
