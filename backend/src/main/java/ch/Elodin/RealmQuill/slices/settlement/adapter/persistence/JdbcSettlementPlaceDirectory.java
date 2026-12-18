package ch.Elodin.RealmQuill.slices.settlement.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementPlaceDirectory;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.FactionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementPlaceDTO;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.util.List;
import java.util.Optional;

/**
 * Places of the current user with world, ruling faction and kind (location points to a city, a village, a site or a
 * battlemap; a site of type HAMLET is a hamlet),
 * and the factions of the worlds.
 */
public class JdbcSettlementPlaceDirectory implements SettlementPlaceDirectory {

    private static final String PLACES = """
            SELECT l.id AS id, COALESCE(c.city_name, v.village_name, s.name, b.name) AS name, l.campaign_ID AS world_id,
                   l.faction_id AS faction_id,
                   CASE WHEN l.city_ID IS NOT NULL THEN 'CITY' WHEN l.village_ID IS NOT NULL THEN 'VILLAGE'
                        WHEN l.battlemap_id IS NOT NULL THEN 'BATTLEMAP' WHEN s.site_type = 'HAMLET' THEN 'HAMLET'
                        ELSE 'SITE' END AS kind
            FROM location l
            LEFT JOIN city c ON c.city_ID = l.city_ID
            LEFT JOIN village v ON v.village_ID = l.village_ID
            LEFT JOIN site s ON s.id = l.site_id
            LEFT JOIN battlemap b ON b.id = l.battlemap_id
            WHERE l.owner_id = ?""";

    private static final String FACTIONS = """
            SELECT id, name, campaign_id
            FROM faction
            WHERE owner_id = ? AND campaign_id IS NOT NULL
            ORDER BY 2""";

    private static final RowMapper<SettlementPlaceDTO> PLACE_ROW = (row, index) -> new SettlementPlaceDTO(
            row.getLong("id"), row.getString("name"), row.getObject("world_id", Long.class),
            row.getObject("faction_id", Long.class), PlaceKind.valueOf(row.getString("kind")));
    private static final RowMapper<FactionDTO> FACTION_ROW = (row, index) ->
            new FactionDTO(row.getLong("id"), row.getString("name"), row.getLong("campaign_id"));

    private final JdbcTemplate jdbc;
    private final MapOwnerProvider owner;

    public JdbcSettlementPlaceDirectory(JdbcTemplate jdbc, MapOwnerProvider owner) {
        this.jdbc = jdbc;
        this.owner = owner;
    }

    @Override
    public List<SettlementPlaceDTO> places() {
        return jdbc.query(PLACES + " ORDER BY 2", PLACE_ROW, owner.currentUserId());
    }

    @Override
    public Optional<SettlementPlaceDTO> place(long placeId) {
        return jdbc.query(PLACES + " AND l.id = ?", PLACE_ROW, owner.currentUserId(), placeId).stream().findFirst();
    }

    @Override
    public List<FactionDTO> factions() {
        return jdbc.query(FACTIONS, FACTION_ROW, owner.currentUserId());
    }
}
