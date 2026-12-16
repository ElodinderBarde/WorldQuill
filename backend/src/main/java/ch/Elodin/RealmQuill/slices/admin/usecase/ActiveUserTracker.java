package ch.Elodin.RealmQuill.slices.admin.usecase;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Counts the users with a request in the last minutes, in memory of this backend instance. The automatic update
 * (deploy/scripts/auto-update.sh) waits for 0. Only user names and times, nothing is stored.
 */
public class ActiveUserTracker {

    public static final Duration ACTIVE_WINDOW = Duration.ofMinutes(15);

    private final Clock clock;
    private final Map<String, Instant> lastRequestByUser = new ConcurrentHashMap<>();

    public ActiveUserTracker(Clock clock) {
        this.clock = clock;
    }

    public void record(String username) {
        lastRequestByUser.put(username, clock.instant());
    }

    public int activeUsers() {
        final Instant limit = clock.instant().minus(ACTIVE_WINDOW);
        lastRequestByUser.values().removeIf(lastRequest -> lastRequest.isBefore(limit));
        return lastRequestByUser.size();
    }
}
