package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldContents;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldPart;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.IntStream;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

/** The statements follow the foreign keys, run per chunk and delete the world row last. */
class JdbcWorldRemovalStoreTest {

    private static List<String> allStatements() {
        return Stream.concat(JdbcWorldRemovalStore.STEPS.stream().map(JdbcWorldRemovalStore.Step::sql),
                JdbcWorldRemovalStore.WORLD_STATEMENTS.stream()).toList();
    }

    private static int indexOf(String start) {
        final List<String> statements = allStatements();
        return IntStream.range(0, statements.size()).filter(index -> statements.get(index).startsWith(start))
                .findFirst().orElseThrow(() -> new AssertionError("Kein Schritt: " + start));
    }

    private static void before(String first, String second) {
        assertTrue(indexOf(first) < indexOf(second), first + " muss vor " + second + " stehen");
    }

    @Test
    void rowsWithoutDeleteRuleGoBeforeTheRowTheyPointTo() {
        before("DELETE FROM quest_npc WHERE quest_id", "DELETE FROM quest WHERE");
        before("DELETE FROM quest_npc WHERE npc_id", "DELETE FROM npc WHERE");
        before("UPDATE npc SET home_marker_id = NULL, shop_relations_id = NULL, clan_id = NULL", "DELETE FROM shop_relations");
        before("UPDATE npc SET clan_id = NULL WHERE clan_id", "DELETE FROM npc_clan WHERE");
        before("UPDATE npc SET shop_relations_id = NULL WHERE shop_relations_id", "DELETE FROM shop_relations");
        before("DELETE FROM shop_items", "DELETE FROM shop WHERE");
        before("DELETE FROM shop WHERE", "DELETE FROM location WHERE");
        before("DELETE FROM reputation WHERE", "DELETE FROM npc_clan WHERE");
        before("DELETE FROM location WHERE", "DELETE FROM city WHERE");
        before("DELETE FROM location WHERE", "DELETE FROM village WHERE");
        before("DELETE FROM quest WHERE", "DELETE FROM campaign WHERE");
        before("DELETE FROM npc WHERE", "DELETE FROM campaign WHERE");
        before("DELETE FROM location WHERE", "DELETE FROM campaign WHERE");
        assertEquals(allStatements().size() - 1, indexOf("DELETE FROM campaign WHERE"));
    }

    @Test
    void everyKindHasAnIdQuery() {
        assertEquals(Set.of(WorldPart.values()), JdbcWorldRemovalStore.ID_QUERIES.keySet());
    }

    @Test
    @SuppressWarnings("unchecked")
    void removeAllRunsTheStepsPerChunkAndSkipsEmptyKinds() {
        final NamedParameterJdbcTemplate jdbc = mock(NamedParameterJdbcTemplate.class);
        final List<Integer> npcIds = IntStream.rangeClosed(1, JdbcWorldRemovalStore.CHUNK + 1).boxed().toList();
        final WorldContents contents = new WorldContents(4, Map.of(WorldPart.NPC, npcIds, WorldPart.QUEST, List.of(7)), List.of());

        new JdbcWorldRemovalStore(jdbc).removeAll(contents);

        final String deleteNpcs = "DELETE FROM npc WHERE id IN (:ids)";
        final ArgumentCaptor<Map<String, Object>> chunks = ArgumentCaptor.forClass(Map.class);
        verify(jdbc, times(2)).update(eq(deleteNpcs), chunks.capture());
        assertEquals(JdbcWorldRemovalStore.CHUNK, ((List<Integer>) chunks.getAllValues().get(0).get("ids")).size());
        assertEquals(List.of(JdbcWorldRemovalStore.CHUNK + 1), chunks.getAllValues().get(1).get("ids"));
        verify(jdbc).update(eq("DELETE FROM quest WHERE quest_ID IN (:ids)"), eq(Map.of("ids", List.of(7))));
        // No shops: no statement with an empty IN list (invalid SQL).
        verify(jdbc, never()).update(eq("DELETE FROM shop WHERE shop_ID IN (:ids)"), anyMap());

        final InOrder order = inOrder(jdbc);
        order.verify(jdbc, times(2)).update(eq(deleteNpcs), anyMap());
        JdbcWorldRemovalStore.WORLD_STATEMENTS.forEach(statement -> order.verify(jdbc).update(statement, Map.of("world", 4)));
    }
}
