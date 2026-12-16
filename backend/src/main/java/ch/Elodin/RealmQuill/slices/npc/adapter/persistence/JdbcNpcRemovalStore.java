package ch.Elodin.RealmQuill.slices.npc.adapter.persistence;

import ch.Elodin.RealmQuill.slices.npc.usecase.NpcRemovalStore;

import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Map;

/**
 * Plain SQL, because a bulk delete of some hundred NPCs through JPA loads every NPC with its relations.
 * The order follows the foreign keys: first the rows that point to an NPC, then the NPCs. Day routine and faction rows
 * have ON DELETE CASCADE, markers ON DELETE SET NULL; the statements make it independent of the database rules.
 */
@Component
public class JdbcNpcRemovalStore implements NpcRemovalStore {

    private static final List<String> STATEMENTS = List.of(
            "DELETE FROM quest_npc WHERE npc_id IN (:ids)",
            "DELETE FROM npc_family_relation WHERE source_npc_id IN (:ids) OR related_npc_id IN (:ids)",
            "DELETE FROM npc_stats WHERE npc_id IN (:ids)",
            "DELETE FROM npc_day_location WHERE npc_id IN (:ids)",
            "DELETE FROM faction_member WHERE npc_id IN (:ids)",
            "UPDATE map_marker SET npc_id = NULL WHERE npc_id IN (:ids)",
            "DELETE FROM npc WHERE id IN (:ids)");
    /** MySQL handles long IN lists, but smaller chunks keep each statement short. */
    private static final int CHUNK = 500;

    private final NamedParameterJdbcTemplate jdbc;

    public JdbcNpcRemovalStore(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void removeAll(Collection<Integer> npcIds) {
        final List<Integer> ids = List.copyOf(npcIds);
        for (int start = 0; start < ids.size(); start += CHUNK) {
            final Map<String, Object> chunk = Map.of("ids", ids.subList(start, Math.min(start + CHUNK, ids.size())));
            STATEMENTS.forEach(statement -> jdbc.update(statement, chunk));
        }
    }
}
