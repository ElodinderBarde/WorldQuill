package ch.Elodin.RealmQuill.slices.shop.adapter.persistence;

import ch.Elodin.RealmQuill.slices.shop.usecase.ShopRemovalStore;

import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Map;

/**
 * Plain SQL, because the NPCs of a shop are managed entities with many eager relations (see JdbcNpcRemovalStore).
 * The order follows the foreign keys: first the rows that point to a shop, then the shops.
 * shop_relations and shop_items have no ON DELETE rule; day routine and map markers have ON DELETE SET NULL, the
 * statements make it independent of the database rules. The publication link has no foreign key: without shop id the
 * next publishing of the map creates the shop again (MapPublication.ensureShop), the marker of the link stays.
 * A marker that showed the note of the shop shows its own note again.
 */
@Component
public class JdbcShopRemovalStore implements ShopRemovalStore {

    static final List<String> STATEMENTS = List.of(
            "UPDATE npc SET shop_relations_id = NULL WHERE shop_relations_id IN "
                    + "(SELECT r.shop_relations_ID FROM shop_relations r WHERE r.shop_ID IN (:ids))",
            "DELETE FROM shop_relations WHERE shop_ID IN (:ids)",
            "DELETE FROM shop_items WHERE shop_ID IN (:ids)",
            "UPDATE npc_day_location SET shop_id = NULL WHERE shop_id IN (:ids)",
            "UPDATE map_marker SET note_source = CASE WHEN note_source = 'SHOP' THEN 'OWN' ELSE note_source END, "
                    + "shop_id = NULL WHERE shop_id IN (:ids)",
            "UPDATE drawn_map_publication_link SET shop_id = NULL, staffed = FALSE WHERE shop_id IN (:ids)",
            "DELETE FROM shop WHERE shop_ID IN (:ids)");
    /** MySQL handles long IN lists, but smaller chunks keep each statement short. */
    static final int CHUNK = 500;

    private final NamedParameterJdbcTemplate jdbc;

    public JdbcShopRemovalStore(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void removeAll(Collection<Integer> shopIds) {
        final List<Integer> ids = List.copyOf(shopIds);
        for (int start = 0; start < ids.size(); start += CHUNK) {
            final Map<String, Object> chunk = Map.of("ids", ids.subList(start, Math.min(start + CHUNK, ids.size())));
            STATEMENTS.forEach(statement -> jdbc.update(statement, chunk));
        }
    }
}
