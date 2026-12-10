package ch.Elodin.RealmQuill.slices.settlement.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopNameDirectory;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

/** Names of the shops of the current user in one world: the world of the shop itself or of its location. */
public class JdbcShopNameDirectory implements ShopNameDirectory {

    private static final String QUERY = """
            SELECT s.name
            FROM shop s
            LEFT JOIN location l ON l.id = s.location_ID
            WHERE s.owner_id = ? AND s.name IS NOT NULL AND (s.campaign_ID = ? OR l.campaign_ID = ?)""";

    private final JdbcTemplate jdbc;
    private final MapOwnerProvider owner;

    public JdbcShopNameDirectory(JdbcTemplate jdbc, MapOwnerProvider owner) {
        this.jdbc = jdbc;
        this.owner = owner;
    }

    @Override
    public List<String> shopNames(long worldId) {
        return jdbc.queryForList(QUERY, String.class, owner.currentUserId(), worldId, worldId);
    }
}
