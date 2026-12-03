package ch.Elodin.RealmQuill.slices.gamelog.usecase;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;
import ch.Elodin.RealmQuill.slices.gamelog.entity.GameLogEntry;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogEntryRequest;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogStatistics;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GameLogInteractorTest {

    private static final Instant NOW = Instant.parse("2026-12-03T18:00:00Z");
    private static final int WORLD_ID = 1;
    private static final int DAYS = 3;

    private final GameLogEntryGateway gateway = mock(GameLogEntryGateway.class);
    private final GameLogInteractor interactor = new GameLogInteractor(gateway, Clock.fixed(NOW, ZoneOffset.UTC));

    @BeforeEach
    void setUp() {
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void recordShortensLongTextAndSkipsEmptyText() {
        interactor.record(GameLogKind.QUEST_STATUS, "x".repeat(GameLogEntry.MAX_TEXT_LENGTH + 10), WORLD_ID);
        interactor.record(GameLogKind.QUEST_STATUS, "  ", WORLD_ID);

        final ArgumentCaptor<GameLogEntry> saved = ArgumentCaptor.forClass(GameLogEntry.class);
        verify(gateway).save(saved.capture());
        assertEquals(GameLogEntry.MAX_TEXT_LENGTH, saved.getValue().getText().length());
        assertTrue(saved.getValue().getText().endsWith("…"));
        assertEquals(NOW, saved.getValue().getCreatedAt());
    }

    @Test
    void clientMayWriteOnlyManualEntriesAndCombatEnd() {
        assertEquals("Notiz", interactor.add(new GameLogEntryRequest(GameLogKind.MANUAL, " Notiz ", WORLD_ID)).text());
        interactor.add(new GameLogEntryRequest(GameLogKind.COMBAT_END, "Kampf beendet", WORLD_ID));

        assertThrows(IllegalArgumentException.class,
                () -> interactor.add(new GameLogEntryRequest(GameLogKind.REPUTATION, "gefälscht", WORLD_ID)));
        assertThrows(IllegalArgumentException.class, () -> interactor.add(new GameLogEntryRequest(GameLogKind.MANUAL, " ", WORLD_ID)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.add(new GameLogEntryRequest(GameLogKind.MANUAL, "x".repeat(GameLogEntry.MAX_TEXT_LENGTH + 1), WORLD_ID)));
    }

    @Test
    void statisticsCountAllKindsAndAllDays_alsoEmptyOnes() {
        final Instant since = LocalDate.of(2026, 12, 1).atStartOfDay(ZoneOffset.UTC).toInstant();
        when(gateway.findSince(eq(WORLD_ID), eq(since))).thenReturn(List.of(
                entry(GameLogKind.MANUAL, "2026-12-01T10:00:00Z"),
                entry(GameLogKind.MANUAL, "2026-12-03T09:00:00Z"),
                entry(GameLogKind.QUEST_STATUS, "2026-12-03T17:00:00Z")));

        final GameLogStatistics statistics = interactor.statistics(WORLD_ID, DAYS);

        assertEquals(3, statistics.total());
        assertEquals(GameLogKind.values().length, statistics.byKind().size());
        assertEquals(2, statistics.byKind().getFirst().count());
        assertEquals(List.of(1L, 0L, 2L), statistics.byDay().stream().map(GameLogStatistics.DayCount::count).toList());
    }

    @Test
    void limitIsKeptWithinBounds() {
        interactor.latest(null, 0);
        interactor.latest(null, GameLogInteractor.MAX_LIMIT + 1);

        verify(gateway).findLatest(null, 1);
        verify(gateway).findLatest(null, GameLogInteractor.MAX_LIMIT);
        verify(gateway, never()).findLatest(null, 0);
    }

    private static GameLogEntry entry(GameLogKind kind, String time) {
        final GameLogEntry entry = new GameLogEntry();
        entry.setKind(kind);
        entry.setText(kind.name());
        entry.setCreatedAt(Instant.parse(time));
        return entry;
    }
}
