package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.DrawnFloorCheck;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * A drawn floor is a live map of the Map Maker (table drawn_map) of the current user. SQL instead of the map
 * slice: the map slice already uses the markers of this slice (publishing), a dependency back would close a cycle.
 */
@Component
public class JdbcDrawnFloorCheck implements DrawnFloorCheck {

    private static final String DRAWN_FLOOR = "Karten-Stockwerk";
    // No check of the map type: the shop shows the live map generated for its building, whatever type it has now.
    private static final String COUNT_LIVE_MAP = "SELECT COUNT(*) FROM drawn_map WHERE id = ? AND owner_id = ? AND status = 'LIVE'";

    private final JdbcTemplate jdbc;
    private final CurrentUserGateway currentUser;

    public JdbcDrawnFloorCheck(JdbcTemplate jdbc, CurrentUserGateway currentUser) {
        this.jdbc = jdbc;
        this.currentUser = currentUser;
    }

    @Override
    public void requireDrawnFloor(long drawnMapId) {
        final Integer count = jdbc.queryForObject(COUNT_LIVE_MAP, Integer.class, drawnMapId, currentUser.currentUser().getId());
        if (count == null || count == 0) {
            throw new NotFoundException(DRAWN_FLOOR, drawnMapId);
        }
    }
}
