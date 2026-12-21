package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.slices.world.usecase.WorldRemovalStore;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldContents;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldPart;

import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Consumer;

/**
 * Plain SQL: a world can hold thousands of NPCs and markers, and JPA would load each of them with its relations.
 * The steps follow the foreign keys. Several old foreign keys have no delete rule (quest.campaign_id, npc.clan_id,
 * npc.shop_relations_id, shop.location_ID, quest_npc, location.city_id ...), so every row that points to a deleted row
 * goes first or loses the link. Rows with ON DELETE CASCADE or SET NULL are deleted explicitly too: the order does not
 * depend on the rules of the database.
 * drawn_map, settlement_rule and gallery_image have no foreign key to the world: settlement_rule goes here, maps and
 * images go through the listeners of their slices (files included).
 */
@Component
public class JdbcWorldRemovalStore implements WorldRemovalStore {

    /** MySQL handles long IN lists, but smaller chunks keep each statement short. */
    static final int CHUNK = 500;

    private static final String WORLD = "world";
    private static final String IDS = "ids";
    private static final String PLACES_OF_WORLD = "SELECT id FROM location WHERE campaign_id = :world";

    /** Queries of the ids per kind; parameter :world. */
    static final Map<WorldPart, String> ID_QUERIES = idQueries();

    /** Notes of the entries: table, id column and kind of the ids. The note of the world itself comes extra. */
    static final List<NoteSource> NOTE_SOURCES = List.of(
            new NoteSource("city", "city_ID", WorldPart.CITY),
            new NoteSource("village", "village_ID", WorldPart.VILLAGE),
            new NoteSource("site", "id", WorldPart.SITE),
            new NoteSource("battlemap", "id", WorldPart.BATTLEMAP),
            new NoteSource("faction", "id", WorldPart.FACTION),
            new NoteSource("npc_clan", "id", WorldPart.CLAN),
            new NoteSource("npc", "id", WorldPart.NPC),
            new NoteSource("shop", "shop_ID", WorldPart.SHOP),
            new NoteSource("quest", "quest_ID", WorldPart.QUEST),
            new NoteSource("map_marker", "id", WorldPart.MARKER));

    /** Statements on id lists (parameter :ids, one kind each), in this order. */
    static final List<Step> STEPS = List.of(
            // Cycles and links from outside the world.
            new Step("UPDATE npc SET home_marker_id = NULL, shop_relations_id = NULL, clan_id = NULL WHERE id IN (:ids)", WorldPart.NPC),
            new Step("UPDATE npc SET clan_id = NULL WHERE clan_id IN (:ids)", WorldPart.CLAN),
            new Step("UPDATE npc SET shop_relations_id = NULL WHERE shop_relations_id IN "
                    + "(SELECT r.shop_relations_ID FROM shop_relations r WHERE r.shop_ID IN (:ids))", WorldPart.SHOP),
            new Step("UPDATE npc SET home_marker_id = NULL WHERE home_marker_id IN (:ids)", WorldPart.MARKER),
            new Step("UPDATE faction SET core_clan_id = NULL WHERE id IN (:ids)", WorldPart.FACTION),
            new Step("UPDATE location SET parent_location_id = NULL WHERE parent_location_id IN (:ids)", WorldPart.PLACE),
            new Step("UPDATE quest SET previous_quest_id = NULL WHERE previous_quest_id IN (:ids)", WorldPart.QUEST),
            // Own folders of a faction stay as own notes (like the delete of a faction in the World tree).
            new Step("UPDATE worldnotes_folder SET faction_id = NULL WHERE faction_id IN (:ids)", WorldPart.FACTION),
            // Quests; encounters stay without quest (encounters belong to the combat categories of the user).
            new Step("DELETE FROM quest_npc WHERE quest_id IN (:ids)", WorldPart.QUEST),
            new Step("DELETE FROM quest_npc WHERE npc_id IN (:ids)", WorldPart.NPC),
            new Step("UPDATE encounter SET quest_id = NULL WHERE quest_id IN (:ids)", WorldPart.QUEST),
            new Step("DELETE FROM quest WHERE quest_ID IN (:ids)", WorldPart.QUEST),
            // NPCs (same rows as JdbcNpcRemovalStore).
            new Step("DELETE FROM npc_family_relation WHERE source_npc_id IN (:ids) OR related_npc_id IN (:ids)", WorldPart.NPC),
            new Step("DELETE FROM npc_stats WHERE npc_id IN (:ids)", WorldPart.NPC),
            new Step("DELETE FROM npc_day_location WHERE npc_id IN (:ids)", WorldPart.NPC),
            new Step("DELETE FROM faction_member WHERE npc_id IN (:ids)", WorldPart.NPC),
            new Step("UPDATE map_marker SET npc_id = NULL WHERE npc_id IN (:ids)", WorldPart.NPC),
            new Step("DELETE FROM npc WHERE id IN (:ids)", WorldPart.NPC),
            // Markers.
            new Step("UPDATE npc_day_location SET marker_id = NULL WHERE marker_id IN (:ids)", WorldPart.MARKER),
            new Step("DELETE FROM map_marker_item WHERE marker_id IN (:ids)", WorldPart.MARKER),
            new Step("DELETE FROM map_marker WHERE id IN (:ids)", WorldPart.MARKER),
            // Shops (same rows as JdbcShopRemovalStore).
            new Step("DELETE FROM shop_relations WHERE shop_ID IN (:ids)", WorldPart.SHOP),
            new Step("DELETE FROM shop_items WHERE shop_ID IN (:ids)", WorldPart.SHOP),
            new Step("UPDATE npc_day_location SET shop_id = NULL WHERE shop_id IN (:ids)", WorldPart.SHOP),
            new Step("UPDATE map_marker SET note_source = CASE WHEN note_source = 'SHOP' THEN 'OWN' ELSE note_source END, "
                    + "shop_id = NULL WHERE shop_id IN (:ids)", WorldPart.SHOP),
            new Step("UPDATE drawn_map_publication_link SET shop_id = NULL, staffed = FALSE WHERE shop_id IN (:ids)", WorldPart.SHOP),
            new Step("DELETE FROM shop WHERE shop_ID IN (:ids)", WorldPart.SHOP),
            // Standings, clans, factions.
            new Step("DELETE FROM reputation_event WHERE reputation_id IN (:ids)", WorldPart.REPUTATION),
            new Step("DELETE FROM reputation WHERE id IN (:ids)", WorldPart.REPUTATION),
            new Step("DELETE FROM reputation_conflict WHERE source_clan_id IN (:ids) OR target_clan_id IN (:ids)", WorldPart.CLAN),
            new Step("DELETE FROM relation_graph_position WHERE clan_id IN (:ids)", WorldPart.CLAN),
            new Step("DELETE FROM relation_graph_position WHERE faction_id IN (:ids)", WorldPart.FACTION),
            new Step("UPDATE map_marker SET clan_id = NULL WHERE clan_id IN (:ids)", WorldPart.CLAN),
            new Step("UPDATE faction SET core_clan_id = NULL WHERE core_clan_id IN (:ids)", WorldPart.CLAN),
            new Step("DELETE FROM npc_clan WHERE id IN (:ids)", WorldPart.CLAN),
            new Step("DELETE FROM faction_member WHERE faction_id IN (:ids)", WorldPart.FACTION),
            new Step("DELETE FROM faction WHERE id IN (:ids)", WorldPart.FACTION),
            // Places; the city, village, site or battlemap row after its place (location.city_id has no delete rule).
            new Step("DELETE FROM map_zone WHERE location_id IN (:ids)", WorldPart.PLACE),
            new Step("DELETE FROM map_view_state WHERE location_id IN (:ids)", WorldPart.PLACE),
            new Step("DELETE FROM location WHERE id IN (:ids)", WorldPart.PLACE),
            new Step("DELETE FROM city WHERE city_ID IN (:ids)", WorldPart.CITY),
            new Step("DELETE FROM village WHERE village_ID IN (:ids)", WorldPart.VILLAGE),
            new Step("DELETE FROM site WHERE id IN (:ids)", WorldPart.SITE),
            new Step("DELETE FROM battlemap WHERE id IN (:ids)", WorldPart.BATTLEMAP));

    /** Statements on the world itself (parameter :world), after the steps; the world row last. */
    static final List<String> WORLD_STATEMENTS = List.of(
            "DELETE FROM map_zone WHERE campaign_id = :world",
            "DELETE FROM map_view_state WHERE campaign_id = :world",
            "DELETE FROM game_log_entry WHERE campaign_id = :world",
            "DELETE FROM dashboard_counter WHERE campaign_id = :world",
            "DELETE FROM settlement_rule WHERE world_id = :world",
            "DELETE FROM campaign WHERE campaign_Id = :world");

    private static final String WORLD_NOTE = "SELECT note_id FROM campaign WHERE campaign_Id = :world AND note_id IS NOT NULL";

    private final NamedParameterJdbcTemplate jdbc;

    public JdbcWorldRemovalStore(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static Map<WorldPart, String> idQueries() {
        final Map<WorldPart, String> queries = new EnumMap<>(WorldPart.class);
        queries.put(WorldPart.PLACE, PLACES_OF_WORLD);
        queries.put(WorldPart.CITY, "SELECT city_id FROM location WHERE campaign_id = :world AND city_id IS NOT NULL");
        queries.put(WorldPart.VILLAGE, "SELECT village_id FROM location WHERE campaign_id = :world AND village_id IS NOT NULL");
        queries.put(WorldPart.SITE, "SELECT site_id FROM location WHERE campaign_id = :world AND site_id IS NOT NULL");
        queries.put(WorldPart.BATTLEMAP, "SELECT battlemap_id FROM location WHERE campaign_id = :world AND battlemap_id IS NOT NULL");
        queries.put(WorldPart.FACTION, "SELECT id FROM faction WHERE campaign_id = :world");
        queries.put(WorldPart.CLAN, "SELECT id FROM npc_clan WHERE campaign_id = :world");
        queries.put(WorldPart.NPC, "SELECT id FROM npc WHERE campaign_id = :world");
        // A shop without world in a place of the world goes too: shop.location_ID has no delete rule.
        queries.put(WorldPart.SHOP, "SELECT shop_ID FROM shop WHERE campaign_id = :world OR location_ID IN (" + PLACES_OF_WORLD + ")");
        queries.put(WorldPart.QUEST, "SELECT quest_ID FROM quest WHERE campaign_id = :world");
        queries.put(WorldPart.MARKER, "SELECT id FROM map_marker WHERE campaign_id = :world OR location_id IN (" + PLACES_OF_WORLD + ")"
                + " OR drawn_map_id IN (SELECT d.id FROM drawn_map d WHERE d.world_id = :world OR d.place_id IN (" + PLACES_OF_WORLD + "))");
        queries.put(WorldPart.REPUTATION, "SELECT id FROM reputation WHERE fk_clan_id IN (SELECT id FROM npc_clan WHERE campaign_id = :world)"
                + " OR faction_id IN (SELECT id FROM faction WHERE campaign_id = :world) OR location_id IN (" + PLACES_OF_WORLD + ")");
        return Map.copyOf(queries);
    }

    @Override
    public WorldContents contentsOf(int worldId) {
        final Map<String, Object> world = Map.of(WORLD, worldId);
        final Map<WorldPart, List<Integer>> ids = new EnumMap<>(WorldPart.class);
        ID_QUERIES.forEach((part, query) -> ids.put(part, jdbc.queryForList(query, world, Integer.class).stream().distinct().toList()));
        final Set<Long> noteIds = new LinkedHashSet<>(jdbc.queryForList(WORLD_NOTE, world, Long.class));
        NOTE_SOURCES.forEach(source -> noteIds.addAll(notesOf(source, ids.getOrDefault(source.part(), List.of()))));
        return new WorldContents(worldId, ids, List.copyOf(noteIds));
    }

    @Override
    public void removeAll(WorldContents contents) {
        STEPS.forEach(step -> inChunks(contents.ids(step.part()), chunk -> jdbc.update(step.sql(), chunk)));
        final Map<String, Object> world = Map.of(WORLD, contents.worldId());
        WORLD_STATEMENTS.forEach(statement -> jdbc.update(statement, world));
    }

    private List<Long> notesOf(NoteSource source, List<Integer> ids) {
        final String query = "SELECT note_id FROM " + source.table() + " WHERE " + source.idColumn() + " IN (:ids) AND note_id IS NOT NULL";
        final List<Long> notes = new ArrayList<>();
        inChunks(ids, chunk -> notes.addAll(jdbc.queryForList(query, chunk, Long.class)));
        return notes.stream().filter(Objects::nonNull).toList();
    }

    private static void inChunks(List<Integer> ids, Consumer<Map<String, Object>> action) {
        for (int start = 0; start < ids.size(); start += CHUNK) {
            action.accept(Map.of(IDS, ids.subList(start, Math.min(start + CHUNK, ids.size()))));
        }
    }

    /** One statement on the ids of one kind. */
    record Step(String sql, WorldPart part) {
    }

    /** Table with a note_id column whose rows belong to the given kind. */
    record NoteSource(String table, String idColumn, WorldPart part) {
    }
}
