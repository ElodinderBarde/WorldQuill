package ch.Elodin.RealmQuill.slices.admin.adapter.persistence;

import ch.Elodin.RealmQuill.slices.admin.entity.UserActivity;
import ch.Elodin.RealmQuill.slices.admin.usecase.UserActivityCounts;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.EnumMap;
import java.util.HashMap;
import java.util.Map;

/**
 * Counts per owner over the tables of the other slices. Plain SQL without the tenant filter of Hibernate: the admin
 * counts the rows of all users. COUNT only, no contents.
 */
public class JdbcUserActivityCounts implements UserActivityCounts {

    private static final Map<UserActivity, String> QUERIES = queries();

    private final JdbcTemplate jdbc;

    public JdbcUserActivityCounts(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static Map<UserActivity, String> queries() {
        final Map<UserActivity, String> queries = new EnumMap<>(UserActivity.class);
        // The worlds have their owner in app_user_id (older column name than owner_id of the other tables).
        queries.put(UserActivity.WORLDS, countBy("campaign", "app_user_id"));
        queries.put(UserActivity.NOTES, countBy("worldnotes_note", "user_id"));
        queries.put(UserActivity.QUESTS, countBy("quest", "owner_id"));
        queries.put(UserActivity.NPCS, countBy("npc", "owner_id"));
        queries.put(UserActivity.NPCS_FROM_GENERATOR, "SELECT owner_id, COUNT(*) FROM npc WHERE from_generator = TRUE GROUP BY owner_id");
        queries.put(UserActivity.SHOPS, countBy("shop", "owner_id"));
        queries.put(UserActivity.PLAYER_CHARACTERS, countBy("player_character", "owner_id"));
        queries.put(UserActivity.ENCOUNTERS, countBy("encounter", "owner_id"));
        queries.put(UserActivity.MAP_MARKERS, countBy("map_marker", "owner_id"));
        queries.put(UserActivity.LOG_ENTRIES, countBy("game_log_entry", "owner_id"));
        queries.put(UserActivity.DRAWN_MAPS, countBy("drawn_map", "owner_id"));
        queries.put(UserActivity.SHARED_LIST_ENTRIES,
                "SELECT created_by, COUNT(*) FROM shared_list_entry WHERE created_by IS NOT NULL GROUP BY created_by");
        return queries;
    }

    private static String countBy(String table, String ownerColumn) {
        return "SELECT " + ownerColumn + ", COUNT(*) FROM " + table + " GROUP BY " + ownerColumn;
    }

    @Override
    public Map<UserActivity, Map<Long, Long>> countsPerUser() {
        final Map<UserActivity, Map<Long, Long>> counts = new EnumMap<>(UserActivity.class);
        QUERIES.forEach((activity, sql) -> {
            final Map<Long, Long> perUser = new HashMap<>();
            jdbc.query(sql, row -> {
                perUser.put(row.getLong(1), row.getLong(2));
            });
            counts.put(activity, perUser);
        });
        return counts;
    }
}
