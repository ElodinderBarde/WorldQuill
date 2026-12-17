package ch.Elodin.RealmQuill.slices.admin.usecase;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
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
        forgetInactive();
        return lastRequestByUser.size();
    }

    /** The active users with their last request, the latest first (admin page). */
    public List<ActiveUser> activeUserList() {
        forgetInactive();
        return lastRequestByUser.entrySet().stream()
                .map(entry -> new ActiveUser(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparing(ActiveUser::lastRequest).reversed().thenComparing(ActiveUser::username))
                .toList();
    }

    private void forgetInactive() {
        final Instant limit = clock.instant().minus(ACTIVE_WINDOW);
        lastRequestByUser.values().removeIf(lastRequest -> lastRequest.isBefore(limit));
    }

    public record ActiveUser(String username, Instant lastRequest) {
    }
}
