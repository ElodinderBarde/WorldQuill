package ch.Elodin.RealmQuill.slices.shop.adapter.persistence;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

/** The statements follow the foreign keys and keep the NPCs; long id lists go in chunks. */
class JdbcShopRemovalStoreTest {

    private static int indexOf(String fragment) {
        return IntStream.range(0, JdbcShopRemovalStore.STATEMENTS.size())
                .filter(index -> JdbcShopRemovalStore.STATEMENTS.get(index).startsWith(fragment))
                .findFirst().orElseThrow();
    }

    @Test
    void npcsLoseTheRelationBeforeTheRelationsAndTheShopGo() {
        assertTrue(indexOf("UPDATE npc SET shop_relations_id = NULL") < indexOf("DELETE FROM shop_relations"));
        assertTrue(indexOf("DELETE FROM shop_items") < indexOf("DELETE FROM shop WHERE"));
        assertEquals(JdbcShopRemovalStore.STATEMENTS.size() - 1, indexOf("DELETE FROM shop WHERE"));
        // NPCs are never deleted.
        assertTrue(JdbcShopRemovalStore.STATEMENTS.stream().noneMatch(statement -> statement.startsWith("DELETE FROM npc")));
    }

    @Test
    @SuppressWarnings("unchecked")
    void removeAllRunsEveryStatementPerChunk() {
        final NamedParameterJdbcTemplate jdbc = mock(NamedParameterJdbcTemplate.class);
        final List<Integer> ids = IntStream.rangeClosed(1, JdbcShopRemovalStore.CHUNK + 1).boxed().toList();

        new JdbcShopRemovalStore(jdbc).removeAll(ids);

        final InOrder order = inOrder(jdbc);
        JdbcShopRemovalStore.STATEMENTS.forEach(statement -> order.verify(jdbc).update(eq(statement), anyMap()));
        final ArgumentCaptor<Map<String, Object>> chunks = ArgumentCaptor.forClass(Map.class);
        verify(jdbc, times(JdbcShopRemovalStore.STATEMENTS.size() * 2)).update(anyString(), chunks.capture());
        assertEquals(JdbcShopRemovalStore.CHUNK, ((List<Integer>) chunks.getAllValues().get(0).get("ids")).size());
        assertEquals(List.of(JdbcShopRemovalStore.CHUNK + 1), chunks.getAllValues().get(chunks.getAllValues().size() - 1).get("ids"));
    }
}
