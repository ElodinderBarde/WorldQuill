package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.TooManyRequestsException;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginAttempt;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOrigin;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOutcome;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

/**
 * Log of the logins and the lock after failed attempts: a name is locked after MAX_NAME_FAILURES wrong passwords in
 * LOCK_WINDOW, an IP after MAX_IP_FAILURES (attempts with many names). A success or ADMIN ends the lock of a name.
 */
@Service
public class LoginGuard {

    static final int MAX_NAME_FAILURES = 5;
    static final int MAX_IP_FAILURES = 20;
    static final Duration LOCK_WINDOW = Duration.ofMinutes(15);
    static final Duration RETENTION = Duration.ofDays(90);
    static final String LOCKED_MESSAGE = "Zu viele Fehlversuche. Bitte versuche es in " + LOCK_WINDOW.toMinutes()
            + " Minuten wieder.";
    // Column sizes of login_attempt.
    private static final int MAX_NAME_LENGTH = 100;
    private static final int MAX_IP_LENGTH = 64;
    private static final int MAX_BROWSER_LENGTH = 255;

    private final LoginAttemptGateway gateway;
    private final Clock clock;

    public LoginGuard(LoginAttemptGateway gateway, Clock clock) {
        this.gateway = gateway;
        this.clock = clock;
    }

    /** Key of a name in the log: lower case, without spaces at the ends, at most the column length. */
    public static String nameKey(String name) {
        return cut(name == null ? "" : name.trim().toLowerCase(Locale.ROOT), MAX_NAME_LENGTH);
    }

    /**
     * Logs the attempt as LOCKED and throws when the name or the IP is locked.
     * @throws TooManyRequestsException while the lock lasts
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW, noRollbackFor = TooManyRequestsException.class)
    public void requireNotLocked(String username, LoginOrigin origin) {
        final Instant since = clock.instant().minus(LOCK_WINDOW);
        final boolean nameLocked = gateway.countNameFailuresSince(nameKey(username), since) >= MAX_NAME_FAILURES;
        final boolean ipLocked = origin.ip() != null && gateway.countIpFailuresSince(origin.ip(), since) >= MAX_IP_FAILURES;
        if (nameLocked || ipLocked) {
            save(username, null, LoginOutcome.LOCKED, origin);
            throw new TooManyRequestsException(LOCKED_MESSAGE);
        }
    }

    /** Own transaction: the log stays when the login fails with an exception. */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String username, Long userId, LoginOutcome outcome, LoginOrigin origin) {
        save(username, userId, outcome, origin);
    }

    @Transactional(readOnly = true)
    public List<String> lockedNames() {
        return gateway.namesWithFailures(clock.instant().minus(LOCK_WINDOW), MAX_NAME_FAILURES);
    }

    /** Deletes the attempts older than RETENTION; returns their number. */
    @Transactional
    public int purge() {
        return gateway.deleteBefore(clock.instant().minus(RETENTION));
    }

    private void save(String username, Long userId, LoginOutcome outcome, LoginOrigin origin) {
        gateway.save(new LoginAttempt(null, clock.instant(), nameKey(username), userId, outcome,
                cut(origin.ip(), MAX_IP_LENGTH), cut(origin.browser(), MAX_BROWSER_LENGTH)));
    }

    private static String cut(String text, int maxLength) {
        return text == null || text.length() <= maxLength ? text : text.substring(0, maxLength);
    }
}
