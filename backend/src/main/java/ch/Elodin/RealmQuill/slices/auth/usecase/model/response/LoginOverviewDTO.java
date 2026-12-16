package ch.Elodin.RealmQuill.slices.auth.usecase.model.response;

import java.time.Instant;
import java.util.List;

/**
 * Admin: newest login attempts, the failures of the last day and the locked names (warning).
 */
public record LoginOverviewDTO(List<Attempt> attempts, int failuresLastDay, List<String> lockedNames) {

    public record Attempt(long id, Instant attemptedAt, String username, String outcome, boolean failed, String ip,
                          String browser) {
    }
}
