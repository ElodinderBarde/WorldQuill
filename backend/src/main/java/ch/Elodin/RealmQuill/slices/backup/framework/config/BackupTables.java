package ch.Elodin.RealmQuill.slices.backup.framework.config;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupPart;
import java.util.Collections;
import java.util.EnumMap;
import java.util.HashMap;
import ch.Elodin.RealmQuill.slices.backup.adapter.json.MapDocumentKeys;
import ch.Elodin.RealmQuill.slices.backup.adapter.json.RuleConditionKeys;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import ch.Elodin.RealmQuill.slices.mapasset.usecase.MapAssetInteractor;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * The tables of a backup and how their rows refer to each other. A new table with user data belongs here;
 * BackupSchemaCheck reports at start any table or foreign key that this list does not cover.
 * References to shared tables (races, names, items, monsters, shop types, customer roles) are not listed: they keep
 * their value. shop_employee holds global positions (owner_id NULL) and own ones: only the own ones are in the backup,
 * a reference to a global one keeps its value (refsWithSharedRows).
 * Map Maker: own assets with their files, maps with their preview, the links of the published stamps and the
 * settlement rules. System assets are shared rows (owner NULL) and keep their key, also inside the map documents.
 * The pictures of the layers of a live map (drawn_map_render_layer) stay out because of their size: opening the map
 * in the editor renders them again.
 */
final class BackupTables {

    static final String WORLD_TABLE = "campaign";
    static final String WORLD_NAME_COLUMN = "campaign_name";
    private static final String OWNER = "owner_id";
    private static final String NOTE = "worldnotes_note";
    private static final String NOTE_ID = "note_id";

    /** Tables with user data that the backup leaves out on purpose. */
    static final Set<String> EXCLUDED = Set.of(
            "chat_session",      // live sessions with join codes of other people
            "notes_trash_item",   // trash, deleted after 24 hours
            "user_guide_hidden",  // display switch "guide hidden", no game data
            "map_view_state");    // hidden layers and elements per map: a display switch, its ids would not match after an import

    private BackupTables() {
    }

    private static final String MAP = "drawn_map";
    private static final String ASSET = "map_asset";
    private static final String ASSET_ID = "asset_id";

    /** Part of every table for the choice of the import (BackupTablesTest: no table without part). */
    static final Map<BackupPart, List<String>> PART_TABLES = partTables();

    private static Map<BackupPart, List<String>> partTables() {
        final Map<BackupPart, List<String>> parts = new EnumMap<>(BackupPart.class);
        parts.put(BackupPart.NOTES, List.of("worldnotes_category", "worldnotes_folder", NOTE, "worldnotes_note_link", "note_image"));
        parts.put(BackupPart.WORLDS, List.of(WORLD_TABLE, "city", "village", "site", "battlemap", "faction", "location",
                "npc_clan", "gallery_image", "map_layer", "map_marker", "map_marker_item", "map_zone", "map_filter_group", "own_map_symbol", "reputation",
                "reputation_event", "reputation_conflict", "relation_graph_position", "game_log_entry", "day_routine_rule",
                "dashboard_counter"));
        parts.put(BackupPart.NPCS, List.of("npc", "npc_stats", "npc_family_relation", "npc_day_location", "faction_member"));
        parts.put(BackupPart.SHOPS, List.of("shop", "shop_items", "shop_employee", "shop_relations", "user_item_price",
                "user_item_custom"));
        parts.put(BackupPart.QUESTS, List.of("quest", "quest_npc", "encounter_category", "encounter", "notice_job_template"));
        parts.put(BackupPart.PLAYERS, List.of("party", "player_character", "player_character_action", "inventory_item"));
        parts.put(BackupPart.MAPS, List.of(ASSET, "map_asset_revision", "map_asset_map_type", "map_asset_biome",
                "map_asset_sort_order", MAP, "drawn_map_publication_link", "settlement_rule"));
        parts.put(BackupPart.SETTINGS, List.of("grid_layout", "user_theme", "own_source_book", "hidden_catalog_entry"));
        return Collections.unmodifiableMap(parts);
    }

    private static Map<String, BackupPart> partOfTable() {
        final Map<String, BackupPart> partOf = new HashMap<>();
        PART_TABLES.forEach((part, tables) -> tables.forEach(table -> partOf.put(table, part)));
        return partOf;
    }

    static BackupSchema schema(ObjectMapper json) {
        return new BackupSchema(List.of(
                // Notes first: almost every world table points to its note. Start data of a new user is reused.
                BackupTable.owned("worldnotes_category", "id", "user_id").matchBy("name"),
                BackupTable.owned("worldnotes_folder", "id", "user_id")
                        .refs("category_id", "worldnotes_category", "parent_id", "worldnotes_folder", "faction_id", "faction")
                        .matchBy("name", "parent_id", "category_id"),
                BackupTable.owned(NOTE, "id", "user_id")
                        .refs("category_id", "worldnotes_category", "folder_id", "worldnotes_folder")
                        .matchBy("title", "folder_id"),
                BackupTable.dependent("worldnotes_note_link", "id", NOTE_ID, NOTE).refs("target_note_id", NOTE),
                // Images of the texts: the texts embed them by name, so the name stays; an existing name is reused.
                BackupTable.owned("note_image", "id", OWNER).matchBy("file_name").image("image_key"),

                BackupTable.owned(WORLD_TABLE, "campaign_Id", "app_user_id").refs(NOTE_ID, NOTE),
                BackupTable.owned("city", "city_ID", OWNER).refs(NOTE_ID, NOTE),
                BackupTable.owned("village", "village_ID", OWNER).refs(NOTE_ID, NOTE),
                BackupTable.owned("site", "id", OWNER).refs(NOTE_ID, NOTE),
                BackupTable.owned("battlemap", "id", OWNER).refs(NOTE_ID, NOTE),
                BackupTable.owned("faction", "id", OWNER)
                        .refs("campaign_id", WORLD_TABLE, "core_clan_id", "npc_clan", NOTE_ID, NOTE),
                BackupTable.owned("location", "id", OWNER)
                        .refs("campaign_id", WORLD_TABLE, "city_id", "city", "village_id", "village", "site_id", "site",
                                "battlemap_id", "battlemap", "faction_id", "faction", "parent_location_id", "location"),
                // rufkonflikt*: legacy columns with a unique key over all users; a copy would collide.
                BackupTable.owned("npc_clan", "id", OWNER)
                        .refs("campaign_id", WORLD_TABLE, "faction_id", "faction", "location_id", "location", NOTE_ID, NOTE)
                        .omit("rufkonflikt", "rufkonflikttarget"),
                BackupTable.owned("party", "id", OWNER).refs(NOTE_ID, NOTE),
                BackupTable.owned("player_character", "id", OWNER)
                        .refs("party_id", "party", NOTE_ID, NOTE, "backstory_note_id", NOTE),
                BackupTable.owned("player_character_action", "id", OWNER).refs("character_id", "player_character"),
                BackupTable.owned("shop", "shop_ID", OWNER)
                        .refs("location_ID", "location", "campaign_id", WORLD_TABLE, NOTE_ID, NOTE),
                BackupTable.owned("shop_items", "shop_item_id", OWNER).refs("shop_id", "shop"),
                // Own positions; the import reuses an own position of the same name.
                BackupTable.owned("shop_employee", "shop_employee_ID", OWNER).matchBy("position"),
                BackupTable.owned("shop_relations", "shop_relations_ID", OWNER).refs("shop_ID", "shop")
                        .refsWithSharedRows("shop_employee_ID", "shop_employee"),
                BackupTable.owned("npc", "id", OWNER)
                        .refs("campaign_id", WORLD_TABLE, "shop_relations_id", "shop_relations", "clan_id", "npc_clan",
                                "location_id", "location", "home_location_id", "location", "home_marker_id", "map_marker",
                                NOTE_ID, NOTE),
                BackupTable.owned("npc_stats", "id", OWNER).refs("npc_id", "npc"),
                BackupTable.owned("npc_family_relation", "id", OWNER).refs("source_npc_id", "npc", "related_npc_id", "npc"),
                BackupTable.owned("npc_day_location", "id", OWNER)
                        .refs("npc_id", "npc", "location_id", "location", "shop_id", "shop", "marker_id", "map_marker"),
                BackupTable.owned("faction_member", "id", OWNER).refs("faction_id", "faction", "npc_id", "npc"),
                BackupTable.owned("quest", "quest_ID", OWNER)
                        .refs("campaign_id", WORLD_TABLE, "previous_quest_id", "quest", "questlocation", "location", NOTE_ID, NOTE),
                BackupTable.owned("quest_npc", "quest_npc_id", OWNER).refs("npc_id", "npc", "quest_id", "quest"),
                BackupTable.owned("encounter_category", "id", OWNER).matchBy("name"),
                BackupTable.owned("encounter", "id", OWNER).refs("category_id", "encounter_category", "quest_id", "quest"),
                BackupTable.owned("gallery_image", "id", OWNER)
                        .subject("subject_id", "subject", Map.of("SHOP_INTERIOR", "shop", "CLAN_CREST", "npc_clan",
                                "LOCATION_MAP", "location", "WORLD_MAP", WORLD_TABLE))
                        .image("image_key"),
                BackupTable.owned("map_layer", "id", OWNER).matchBy("name"),
                // Day routine of a shop type (settlement rules, list "Tagesablauf"); shop_type is shared and keeps its id.
                // One own rule per shop type: the import reuses the rule of the same shop type.
                BackupTable.owned("day_routine_rule", "id", OWNER).matchBy("shop_type_id"),
                BackupTable.owned("map_marker", "id", OWNER)
                        .refs("campaign_id", WORLD_TABLE, "clan_id", "npc_clan", "image_id", "gallery_image", "layer_id", "map_layer",
                                "linked_location_id", "location", "location_id", "location", NOTE_ID, NOTE, "npc_id", "npc",
                                "shop_id", "shop", "drawn_map_id", MAP),
                // Items at a marker; the item catalog is shared and keeps its ids.
                BackupTable.owned("map_marker_item", "id", OWNER).refs("marker_id", "map_marker"),
                BackupTable.owned("map_zone", "id", OWNER)
                        .refs("campaign_id", WORLD_TABLE, "image_id", "gallery_image", "layer_id", "map_layer",
                                "location_id", "location", "drawn_map_id", MAP),
                BackupTable.owned("map_filter_group", "id", OWNER).matchBy("name"),
                // Markers name an own symbol by its key (flag "eigen:<key>"), so the key stays; an existing key is reused.
                BackupTable.owned("own_map_symbol", "id", OWNER).matchBy("symbol_key").image("image_key"),
                BackupTable.owned("inventory_item", "id", OWNER).refs("player_character_id", "player_character", "party_id", "party"),
                BackupTable.owned("reputation", "id", OWNER)
                        .refs("fk_clan_id", "npc_clan", "faction_id", "faction", "location_id", "location",
                                "player_character_id", "player_character"),
                BackupTable.owned("reputation_event", "id", OWNER).refs("reputation_id", "reputation", "caused_by_id", "reputation_event"),
                BackupTable.owned("reputation_conflict", null, OWNER).refs("source_clan_id", "npc_clan", "target_clan_id", "npc_clan"),
                BackupTable.owned("relation_graph_position", "id", OWNER).refs("clan_id", "npc_clan", "faction_id", "faction"),
                BackupTable.owned("game_log_entry", "id", OWNER).refs("campaign_id", WORLD_TABLE),
                // Dashboard: the value of a figure is the sum of its rows, so an imported row adds to it.
                BackupTable.owned("dashboard_counter", "id", OWNER).refs("campaign_id", WORLD_TABLE),
                // Settings of the user: the import overwrites them.
                BackupTable.owned("grid_layout", "id", OWNER).matchBy("page"),
                BackupTable.owned("user_theme", "id", OWNER).matchBy("name"),
                // Own source books: only the list. The PDF files stay out (size); the user uploads them again.
                BackupTable.owned("own_source_book", "id", OWNER).matchBy("name").omit("file_key"),
                // entry_id points to the shared catalog (monster, items) and keeps its value.
                BackupTable.owned("hidden_catalog_entry", "id", OWNER).matchBy("catalog", "entry_id"),
                // Own prices: item_id points to the shared catalog and keeps its value.
                BackupTable.owned("user_item_price", "id", OWNER).matchBy("item_id"),
                // Own names, rarities and notes: item_id points to the shared catalog and keeps its value.
                BackupTable.owned("user_item_custom", "id", OWNER).matchBy("item_id"),

                // Map Maker. logical_key is unique over all users: an imported asset gets a new one.
                BackupTable.owned(ASSET, "id", OWNER).refs("current_revision_id", "map_asset_revision")
                        .fresh("logical_key", () -> MapAssetInteractor.USER_KEY_PREFIX + UUID.randomUUID()),
                BackupTable.dependent("map_asset_revision", "id", ASSET_ID, ASSET).files("file_key", "thumbnail_key"),
                BackupTable.dependent("map_asset_map_type", null, ASSET_ID, ASSET),
                BackupTable.dependent("map_asset_biome", null, ASSET_ID, ASSET),
                // The order of the library: own and system assets.
                BackupTable.owned("map_asset_sort_order", null, "user_id").refsWithSharedRows(ASSET_ID, ASSET),
                BackupTable.owned(MAP, "id", OWNER)
                        .refs("draft_of_id", MAP, "source_map_id", MAP, "place_id", "location", "world_id", WORLD_TABLE)
                        .files("preview_key")
                        .json("document", new MapDocumentKeys(json, ASSET), ASSET),
                BackupTable.dependent("drawn_map_publication_link", "id", "map_id", MAP)
                        .refs("marker_id", "map_marker", "shop_id", "shop"),
                // Nonsense jobs of the notice board: templates of the user without references.
                BackupTable.owned("notice_job_template", "id", OWNER),
                BackupTable.owned("settlement_rule", "id", OWNER).refs("world_id", WORLD_TABLE)
                        .json("conditions", new RuleConditionKeys(json, "faction"), "faction")),
                partOfTable());
    }
}
