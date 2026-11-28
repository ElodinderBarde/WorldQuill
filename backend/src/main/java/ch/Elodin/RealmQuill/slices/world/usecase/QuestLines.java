package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.QuestRow;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Quest lines from the "previous quest" links: each line starts with a quest without previous quest and
 * follows the links (a branch: the following quests by name, depth first). A quest alone is no line.
 * Circles in old data are cut: every quest appears at most once.
 */
public final class QuestLines {

    private static final Comparator<QuestRow> BY_NAME =
            Comparator.comparing(QuestRow::name, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));

    private QuestLines() {
    }

    /** Lines with at least two quests, in order; ordered by the name of their first quest. */
    public static List<List<QuestRow>> of(List<QuestRow> quests) {
        final Map<Integer, QuestRow> byId = quests.stream().collect(Collectors.toMap(QuestRow::id, quest -> quest));
        final Map<Integer, List<QuestRow>> following = new HashMap<>();
        quests.stream()
                .filter(quest -> quest.previousQuestId() != null && byId.containsKey(quest.previousQuestId()))
                .forEach(quest -> following.computeIfAbsent(quest.previousQuestId(), key -> new ArrayList<>()).add(quest));
        following.values().forEach(list -> list.sort(BY_NAME));

        final Set<Integer> visited = new HashSet<>();
        final List<List<QuestRow>> lines = new ArrayList<>();
        quests.stream()
                .filter(quest -> quest.previousQuestId() == null || !byId.containsKey(quest.previousQuestId()))
                .sorted(BY_NAME)
                .forEach(head -> {
                    final List<QuestRow> line = new ArrayList<>();
                    collect(head, following, visited, line);
                    if (line.size() > 1) {
                        lines.add(line);
                    }
                });
        return lines;
    }

    /** Position text per quest of a line, e.g. "Der Raub 2/5". */
    public static Map<Integer, String> positions(List<List<QuestRow>> lines) {
        final Map<Integer, String> positions = new HashMap<>();
        lines.forEach(line -> {
            final String head = Objects.toString(line.getFirst().name(), "Questreihe");
            for (int index = 0; index < line.size(); ++index) {
                positions.put(line.get(index).id(), head + " " + (index + 1) + "/" + line.size());
            }
        });
        return positions;
    }

    private static void collect(QuestRow quest, Map<Integer, List<QuestRow>> following, Set<Integer> visited,
                                List<QuestRow> line) {
        if (!visited.add(quest.id())) {
            return;
        }
        line.add(quest);
        following.getOrDefault(quest.id(), List.of()).forEach(next -> collect(next, following, visited, line));
    }
}
