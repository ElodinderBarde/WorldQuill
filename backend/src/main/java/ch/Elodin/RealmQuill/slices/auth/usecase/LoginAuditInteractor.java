package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.LoginOrigin;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOutcome;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.response.LoginOverviewDTO;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;

/** Admin: the log of the logins and lifting the lock of a name. */
@Service
public class LoginAuditInteractor {

    static final int MAX_ATTEMPTS = 500;
    private static final Duration WARNING_PERIOD = Duration.ofDays(1);

    private final LoginAttemptGateway gateway;
    private final LoginGuard guard;
    private final AdminAccess adminAccess;
    private final Clock clock;

    public LoginAuditInteractor(LoginAttemptGateway gateway, LoginGuard guard, AdminAccess adminAccess, Clock clock) {
        this.gateway = gateway;
        this.guard = guard;
        this.adminAccess = adminAccess;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public LoginOverviewDTO overview(int limit, boolean failedOnly) {
        adminAccess.requireAdmin();
        final int size = Math.max(1, Math.min(limit, MAX_ATTEMPTS));
        return new LoginOverviewDTO(
                gateway.newest(size, failedOnly).stream()
                        .map(attempt -> new LoginOverviewDTO.Attempt(attempt.id(), attempt.attemptedAt(), attempt.username(),
                                attempt.outcome().name(), attempt.failed(), attempt.ip(), attempt.browser()))
                        .toList(),
                gateway.countFailuresSince(clock.instant().minus(WARNING_PERIOD)),
                guard.lockedNames());
    }

    public void unlock(String username) {
        adminAccess.requireAdmin();
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Der Name fehlt.");
        }
        guard.record(username, null, LoginOutcome.UNLOCKED, LoginOrigin.UNKNOWN);
    }
}
