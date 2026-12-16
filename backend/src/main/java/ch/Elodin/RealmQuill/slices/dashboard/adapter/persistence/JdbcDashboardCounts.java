package ch.Elodin.RealmQuill.slices.dashboard.adapter.persistence;

import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardFigure;
import ch.Elodin.RealmQuill.slices.dashboard.usecase.DashboardCounts;

import org.springframework.jdbc.core.JdbcTemplate;

import java.util.Arrays;
import java.util.EnumMap;
import java.util.Map;

/**
 * Counts over the tables of other slices with plain SQL. The tenant filter of Hibernate does not apply here, so
 * every query restricts the owner itself. COUNT and SUM only, no contents leave the database.
 */
public class JdbcDashboardCounts implements DashboardCounts {

    private static final String QUESTS = "SELECT COUNT(*) FROM quest WHERE owner_id = ? AND status = ?";
    private static final String ITEMS = "SELECT COUNT(*) FROM game_log_entry WHERE owner_id = ? AND kind = 'ITEM_TRANSFER'";
    private static final String NPCS_MET = "SELECT COUNT(*) FROM npc WHERE owner_id = ? AND met = TRUE";
    private static final String NOTES = "SELECT COUNT(*) FROM worldnotes_note WHERE user_id = ?";
    // Words: runs of white space become one space; the number of spaces plus one is the number of words.
    private static final String NOTE_WORDS = "SELECT COALESCE(SUM(CHAR_LENGTH(c) - CHAR_LENGTH(REPLACE(c, ' ', '')) + 1), 0)"
            + " FROM (SELECT TRIM(REGEXP_REPLACE(COALESCE(content, ''), '[[:space:]]+', ' ')) AS c"
            + " FROM worldnotes_note WHERE user_id = ?) words WHERE c <> ''";
    private static final String QUEST_WORLD = " AND campaign_ID = ?";
    private static final String WORLD = " AND campaign_id = ?";

    private final JdbcTemplate jdbc;

    public JdbcDashboardCounts(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public Map<DashboardFigure, Long> counted(long ownerId, Integer campaignId) {
        final Map<DashboardFigure, Long> counted = new EnumMap<>(DashboardFigure.class);
        counted.put(DashboardFigure.QUESTS_ACTIVE, inWorld(QUESTS, QUEST_WORLD, campaignId, ownerId, "offen"));
        counted.put(DashboardFigure.QUESTS_DONE, inWorld(QUESTS, QUEST_WORLD, campaignId, ownerId, "abgeschlossen"));
        counted.put(DashboardFigure.ITEMS_HANDED_OUT, inWorld(ITEMS, WORLD, campaignId, ownerId));
        counted.put(DashboardFigure.NPCS_MET, inWorld(NPCS_MET, WORLD, campaignId, ownerId));
        counted.put(DashboardFigure.NOTES, number(NOTES, ownerId));
        counted.put(DashboardFigure.NOTE_WORDS, number(NOTE_WORDS, ownerId));
        return counted;
    }

    private long inWorld(String sql, String worldCondition, Integer campaignId, Object... arguments) {
        if (campaignId == null) {
            return number(sql, arguments);
        }
        final Object[] withWorld = Arrays.copyOf(arguments, arguments.length + 1);
        withWorld[arguments.length] = campaignId;
        return number(sql + worldCondition, withWorld);
    }

    private long number(String sql, Object... arguments) {
        final Long value = jdbc.queryForObject(sql, Long.class, arguments);
        return value == null ? 0 : value;
    }
}
