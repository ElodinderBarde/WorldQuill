package ch.Elodin.RealmQuill.slices.gamelog.usecase;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;
import ch.Elodin.RealmQuill.slices.gamelog.entity.GameLogEntry;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogEntryDTO;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogEntryRequest;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogStatistics;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogStatistics.DayCount;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.model.GameLogStatistics.KindCount;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Game log: stores entries of the actions (port GameLog) and of the game master, lists them and counts them. */
public class GameLogInteractor implements GameLog {

    static final int MAX_LIMIT = 500;
    static final int MAX_DAYS = 366;
    private static final String SHORTENED = "…";
    // The client may only write these kinds; the others come from the actions in the backend.
    private static final Set<GameLogKind> CLIENT_KINDS = Set.of(GameLogKind.MANUAL, GameLogKind.COMBAT_END);

    private final GameLogEntryGateway gateway;
    private final Clock clock;

    public GameLogInteractor(GameLogEntryGateway gateway, Clock clock) {
        this.gateway = gateway;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void record(GameLogKind kind, String text, Integer campaignId) {
        if (text == null || text.isBlank()) {
            return;
        }
        gateway.save(entry(kind, shortened(text.trim()), campaignId));
    }

    @Transactional
    public GameLogEntryDTO add(GameLogEntryRequest request) {
        if (request.kind() == null || !CLIENT_KINDS.contains(request.kind())) {
            throw new IllegalArgumentException("Nur freie Einträge und das Kampfende kommen vom Client.");
        }
        if (request.text() == null || request.text().isBlank()) {
            throw new IllegalArgumentException("Der Eintrag braucht einen Text.");
        }
        final String text = request.text().trim();
        if (text.length() > GameLogEntry.MAX_TEXT_LENGTH) {
            throw new IllegalArgumentException("Der Text darf höchstens " + GameLogEntry.MAX_TEXT_LENGTH + " Zeichen haben.");
        }
        return toDto(gateway.save(entry(request.kind(), text, request.campaignId())));
    }

    @Transactional(readOnly = true)
    public List<GameLogEntryDTO> latest(Integer campaignId, int limit) {
        return gateway.findLatest(campaignId, Math.clamp(limit, 1, MAX_LIMIT)).stream().map(GameLogInteractor::toDto).toList();
    }

    @Transactional
    public void delete(long id) {
        gateway.delete(gateway.getById(id));
    }

    /** Counts of the last days (today included). */
    @Transactional(readOnly = true)
    public GameLogStatistics statistics(Integer campaignId, int days) {
        final int span = Math.clamp(days, 1, MAX_DAYS);
        final LocalDate today = LocalDate.now(clock);
        final LocalDate first = today.minusDays(span - 1L);
        final Instant since = first.atStartOfDay(clock.getZone()).toInstant();
        final List<GameLogEntry> entries = gateway.findSince(campaignId, since);

        final Map<GameLogKind, Long> perKind = entries.stream().collect(Collectors.groupingBy(GameLogEntry::getKind, Collectors.counting()));
        final Map<LocalDate, Long> perDay = entries.stream()
                .collect(Collectors.groupingBy(entry -> LocalDate.ofInstant(entry.getCreatedAt(), clock.getZone()), Collectors.counting()));
        final List<KindCount> byKind = Arrays.stream(GameLogKind.values())
                .map(kind -> new KindCount(kind, perKind.getOrDefault(kind, 0L))).toList();
        final List<DayCount> byDay = Stream.iterate(first, day -> !day.isAfter(today), day -> day.plusDays(1))
                .map(day -> new DayCount(day, perDay.getOrDefault(day, 0L))).toList();
        return new GameLogStatistics(span, entries.size(), byKind, byDay);
    }

    private GameLogEntry entry(GameLogKind kind, String text, Integer campaignId) {
        final GameLogEntry entry = new GameLogEntry();
        entry.setKind(kind);
        entry.setText(text);
        entry.setCampaignId(campaignId);
        entry.setCreatedAt(Instant.now(clock));
        return entry;
    }

    private static String shortened(String text) {
        return text.length() <= GameLogEntry.MAX_TEXT_LENGTH ? text
                : text.substring(0, GameLogEntry.MAX_TEXT_LENGTH - SHORTENED.length()) + SHORTENED;
    }

    private static GameLogEntryDTO toDto(GameLogEntry entry) {
        return new GameLogEntryDTO(entry.getId(), entry.getCampaignId(), entry.getCreatedAt(), entry.getKind(), entry.getText());
    }
}
