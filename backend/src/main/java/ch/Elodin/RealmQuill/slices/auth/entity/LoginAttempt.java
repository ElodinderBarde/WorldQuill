package ch.Elodin.RealmQuill.slices.auth.entity;

import java.time.Instant;

/** One login attempt of the log. username: account name in lower case, or the entered name without account. */
public record LoginAttempt(Long id, Instant attemptedAt, String username, Long userId, LoginOutcome outcome, String ip,
                           String browser) {

    public boolean failed() {
        return outcome != LoginOutcome.SUCCESS && outcome != LoginOutcome.UNLOCKED;
    }
}
