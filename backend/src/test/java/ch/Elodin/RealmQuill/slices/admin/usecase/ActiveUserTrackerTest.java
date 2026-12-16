package ch.Elodin.RealmQuill.slices.admin.usecase;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ActiveUserTrackerTest {

    private final AtomicReference<Instant> now = new AtomicReference<>(Instant.parse("2026-12-16T20:00:00Z"));
    private final ActiveUserTracker tracker = new ActiveUserTracker(new Clock() {
        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now.get();
        }
    });

    @Test
    void aUserCountsOnceAndOnlyWithinTheWindow() {
        tracker.record("mira");
        tracker.record("mira");
        tracker.record("tom");
        assertEquals(2, tracker.activeUsers());

        now.set(now.get().plus(ActiveUserTracker.ACTIVE_WINDOW).plusSeconds(1));
        tracker.record("tom");
        assertEquals(1, tracker.activeUsers());
    }
}
