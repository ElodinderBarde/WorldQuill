package ch.Elodin.RealmQuill.slices.gamelog.usecase.model;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;

import java.time.LocalDate;
import java.util.List;

/** Counts of the last days: per kind (all kinds, also 0) and per day (oldest first, also days without entries). */
public record GameLogStatistics(int days, long total, List<KindCount> byKind, List<DayCount> byDay) {

    public record KindCount(GameLogKind kind, long count) {
    }

    public record DayCount(LocalDate day, long count) {
    }
}
