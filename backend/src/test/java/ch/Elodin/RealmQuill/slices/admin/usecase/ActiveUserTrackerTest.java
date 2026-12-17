package ch.Elodin.RealmQuill.slices.admin.usecase;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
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

    @Test
    void theListHasTheLatestRequestFirst_andForgetsInactiveUsers() {
        tracker.record("anna");
        now.set(now.get().plusSeconds(60));
        tracker.record("mira");
        now.set(now.get().plusSeconds(60));
        tracker.record("anna");

        assertEquals(List.of("anna", "mira"), tracker.activeUserList().stream().map(ActiveUserTracker.ActiveUser::username).toList());
        assertEquals(now.get(), tracker.activeUserList().getFirst().lastRequest());

        now.set(now.get().plus(ActiveUserTracker.ACTIVE_WINDOW).minusSeconds(30));
        assertEquals(List.of("anna"), tracker.activeUserList().stream().map(ActiveUserTracker.ActiveUser::username).toList());
    }
}
