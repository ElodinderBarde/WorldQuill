package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.TooManyRequestsException;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginAttempt;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOrigin;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOutcome;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Lock after failed logins and the entries of the login log. */
class LoginGuardTest {

    private static final Instant NOW = Instant.parse("2026-12-16T10:00:00Z");
    private static final LoginOrigin ORIGIN = new LoginOrigin("203.0.113.7", "Firefox " + "x".repeat(300));

    private final LoginAttemptGateway gateway = mock(LoginAttemptGateway.class);
    private final LoginGuard guard = new LoginGuard(gateway, Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    void aNameIsLockedAfterTooManyFailuresInTheWindow() {
        when(gateway.countNameFailuresSince(eq("aria"), eq(NOW.minus(LoginGuard.LOCK_WINDOW)))).thenReturn(LoginGuard.MAX_NAME_FAILURES);

        final TooManyRequestsException exception = assertThrows(TooManyRequestsException.class,
                () -> guard.requireNotLocked(" Aria ", ORIGIN));

        assertEquals(LoginGuard.LOCKED_MESSAGE, exception.getMessage());
        final ArgumentCaptor<LoginAttempt> saved = ArgumentCaptor.forClass(LoginAttempt.class);
        verify(gateway).save(saved.capture());
        assertEquals(LoginOutcome.LOCKED, saved.getValue().outcome());
        assertEquals("aria", saved.getValue().username());
    }

    @Test
    void anIpIsLockedAfterManyFailuresWithDifferentNames() {
        when(gateway.countIpFailuresSince(eq(ORIGIN.ip()), any())).thenReturn(LoginGuard.MAX_IP_FAILURES);

        assertThrows(TooManyRequestsException.class, () -> guard.requireNotLocked("neu", ORIGIN));
    }

    @Test
    void fewerFailuresDoNotLock() {
        when(gateway.countNameFailuresSince(any(), any())).thenReturn(LoginGuard.MAX_NAME_FAILURES - 1);

        assertDoesNotThrow(() -> guard.requireNotLocked("aria", LoginOrigin.UNKNOWN));
    }

    @Test
    void theLogCutsLongValuesToTheColumnSizes() {
        guard.record("Aria", 3L, LoginOutcome.SUCCESS, ORIGIN);

        final ArgumentCaptor<LoginAttempt> saved = ArgumentCaptor.forClass(LoginAttempt.class);
        verify(gateway).save(saved.capture());
        assertEquals(NOW, saved.getValue().attemptedAt());
        assertEquals(255, saved.getValue().browser().length());
        assertEquals(3L, saved.getValue().userId());
    }

    @Test
    void purgeDeletesAfterTheRetention() {
        guard.purge();

        verify(gateway).deleteBefore(NOW.minus(LoginGuard.RETENTION));
    }
}
