package ch.Elodin.RealmQuill.slices.map.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MapPlaceDTO;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.util.List;
import java.util.Optional;

/**
 * Worlds (campaign) and places (location with city, village or site) of the current user. Plain SQL: the map slice
 * reads only ids and names and stays independent of the JPA entities of the world slice.
 */
public class JdbcMapPlaceDirectory implements MapPlaceDirectory {

    private static final String WORLDS = """
            SELECT campaign_ID AS id, campaign_name AS name
            FROM campaign
            WHERE app_user_id = ?""";

    /** Name of a place: the city, village or site that the location points to. */
    private static final String PLACES = """
            SELECT l.id AS id, COALESCE(c.city_name, v.village_name, s.name) AS name, l.campaign_ID AS world_id,
                   CASE WHEN l.city_ID IS NOT NULL THEN 'CITY' WHEN l.village_ID IS NOT NULL THEN 'VILLAGE' ELSE 'SITE' END AS kind,
                   f.name AS faction_name
            FROM location l
            LEFT JOIN city c ON c.city_ID = l.city_ID
            LEFT JOIN village v ON v.village_ID = l.village_ID
            LEFT JOIN site s ON s.id = l.site_id
            LEFT JOIN faction f ON f.id = l.faction_id
            WHERE l.owner_id = ?""";

    private static final RowMapper<MapPlaceDTO> WORLD_ROW = (row, index) -> new MapPlaceDTO(row.getLong("id"), row.getString("name"), null);
    private static final RowMapper<MapPlaceDTO> PLACE_ROW = (row, index) ->
            new MapPlaceDTO(row.getLong("id"), row.getString("name"), row.getObject("world_id", Long.class),
                    row.getString("kind"), row.getString("faction_name"));

    private final JdbcTemplate jdbc;
    private final MapOwnerProvider owner;

    public JdbcMapPlaceDirectory(JdbcTemplate jdbc, MapOwnerProvider owner) {
        this.jdbc = jdbc;
        this.owner = owner;
    }

    @Override
    public List<MapPlaceDTO> worlds() {
        return jdbc.query(WORLDS + " ORDER BY campaign_name", WORLD_ROW, owner.currentUserId());
    }

    @Override
    public List<MapPlaceDTO> places(Long worldId) {
        if (worldId == null) {
            return jdbc.query(PLACES + " ORDER BY 2", PLACE_ROW, owner.currentUserId());
        }
        return jdbc.query(PLACES + " AND l.campaign_ID = ? ORDER BY 2", PLACE_ROW, owner.currentUserId(), worldId);
    }

    @Override
    public Optional<MapPlaceDTO> place(long placeId) {
        return jdbc.query(PLACES + " AND l.id = ?", PLACE_ROW, owner.currentUserId(), placeId).stream().findFirst();
    }

    @Override
    public Optional<MapPlaceDTO> world(long worldId) {
        return jdbc.query(WORLDS + " AND campaign_ID = ?", WORLD_ROW, owner.currentUserId(), worldId).stream().findFirst();
    }
}
