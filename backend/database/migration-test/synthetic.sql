-- Synthetic test rows (no real data). Loaded after the schema.
-- Covers: campaign without owner (V3), missing AUTO_INCREMENT (V2), entity notes and the copies of the
-- old start sync (V4): edited copy, identical copy, clan member note, entity without copy, free folder.
SET FOREIGN_KEY_CHECKS=0;
-- The old insert trigger rejects every NPC with clan (wrong column names); V2 removes it anyway.
DROP TRIGGER IF EXISTS npc_after_insert;

INSERT INTO app_users (id, username, email, password, role) VALUES (1, 'Elodin', 'Elodin@local', 'klartext', 'ADMIN');

INSERT INTO campaign (campaign_Id, campaign_name, user_id, app_user_id) VALUES (1, 'Testwelt', 1, NULL);
INSERT INTO city (city_ID, city_name, citymap, notes) VALUES (1, 'Teststadt', '', 'Stadtnotiz');
INSERT INTO village (village_ID, village_name, notes) VALUES (1, 'Testdorf', 'Dorfnotiz');
INSERT INTO location (id, city_id, campaign_id, questlocation) VALUES (1, 1, 1, 1);
INSERT INTO location (id, village_id, campaign_id, questlocation) VALUES (2, 1, 1, 2);
INSERT INTO npc_clan (id, clan_name, location_id, member_count, notes, campaign_id) VALUES (1, 'Testclan', 1, 0, 'Clannotiz', 1);
INSERT INTO shop (shop_ID, name, location_ID, notes, campaign_id) VALUES (1, 'Testshop', 1, 'Shopnotiz', 1);
INSERT INTO quest (quest_ID, questname, notes, campaign_id) VALUES (1, 'Testquest', NULL, 1);
INSERT INTO npc_first_name (id, first_name) VALUES (1, 'Alrik');
INSERT INTO npc_last_name (id, last_name) VALUES (1, 'Xander');
INSERT INTO npc (id, first_name_id, last_name_id, clan_id, campaign_id, notes) VALUES (1, 1, 1, 1, 1, 'NPC-Notiz');

-- Folder structure of the old start sync
INSERT INTO worldnotes_category (id, name, user_id, created_at, updated_at, version) VALUES (1, 'Allgemein', 1, NOW(6), NOW(6), 0);
INSERT INTO worldnotes_folder (id, name, parent_id, user_id, category_id, created_at, updated_at, version) VALUES
 (1, 'Dein Hauptordner', NULL, 1, 1, NOW(6), NOW(6), 0),
 (2, 'Testwelt', 1, 1, 1, NOW(6), NOW(6), 0),
 (3, 'Ortschaften', 2, 1, 1, NOW(6), NOW(6), 0),
 (4, 'Städte', 3, 1, 1, NOW(6), NOW(6), 0),
 (5, 'Teststadt', 4, 1, 1, NOW(6), NOW(6), 0),
 (6, 'Clans', 2, 1, 1, NOW(6), NOW(6), 0),
 (7, 'Testclan', 6, 1, 1, NOW(6), NOW(6), 0),
 (8, 'Mitglieder', 7, 1, 1, NOW(6), NOW(6), 0),
 (9, 'Alrik Xander', 8, 1, 1, NOW(6), NOW(6), 0),
 (10, 'Meine Ideen', 1, 1, 1, NOW(6), NOW(6), 0),
 (11, 'Weltnotizen', 2, 1, 1, NOW(6), NOW(6), 0);
INSERT INTO worldnotes_note (id, title, content, folder_id, user_id, category_id, created_at, updated_at, version) VALUES
 (1, 'Teststadt', 'Stadtnotiz bearbeitet', 5, 1, 1, NOW(6), NOW(6), 0),
 (2, 'Testclan', 'Clannotiz', 7, 1, 1, NOW(6), NOW(6), 0),
 (3, 'Alrik Xander (Clan: Testclan)', 'Mitglied von Testclan, als null', 9, 1, 1, NOW(6), NOW(6), 0),
 (4, 'Idee', 'Freie Notiz', 10, 1, 1, NOW(6), NOW(6), 0),
 (5, 'Willkommen in NotesHandler', 'Willkommen', 1, 1, 1, NOW(6), NOW(6), 0);

-- Rows with id 0 (exist in the real data): V2 must renumber them before AUTO_INCREMENT.
INSERT INTO city (city_ID, city_name, citymap, notes) VALUES (0, 'Nullstadt', '', 'Notiz Nullstadt');
INSERT INTO location (id, city_id, campaign_id, questlocation) VALUES (0, 0, 1, 0);
-- Quest on location 0 (old "second number" of the location, fixed by V6).
INSERT INTO quest (quest_ID, questname, questlocation, campaign_id) VALUES (2, 'Nullquest', 0, 1);
INSERT INTO shop (shop_ID, name, location_ID, notes, campaign_id) VALUES (2, 'Nullshop', 0, NULL, 1);

-- Rows that point into the void or need the owner of their parent (V7).
-- As in the real database: npc_clan.location_id and reputation.location_id have no foreign key there.
SET @rq_sql = (SELECT CONCAT('ALTER TABLE npc_clan ', GROUP_CONCAT(CONCAT('DROP FOREIGN KEY `', CONSTRAINT_NAME, '`')))
    FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'npc_clan'
      AND COLUMN_NAME = 'location_id' AND REFERENCED_TABLE_NAME IS NOT NULL);
PREPARE rq_statement FROM @rq_sql; EXECUTE rq_statement; DEALLOCATE PREPARE rq_statement;
SET @rq_sql = (SELECT CONCAT('ALTER TABLE reputation ', GROUP_CONCAT(CONCAT('DROP FOREIGN KEY `', CONSTRAINT_NAME, '`')))
    FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'reputation'
      AND COLUMN_NAME = 'location_id' AND REFERENCED_TABLE_NAME IS NOT NULL);
PREPARE rq_statement FROM @rq_sql; EXECUTE rq_statement; DEALLOCATE PREPARE rq_statement;
INSERT INTO npc_clan (id, clan_name, location_id, campaign_id) VALUES (2, 'Verlorener Clan', 999, 1);
INSERT INTO reputation (id, amount, fk_clan_id, location_id, faction) VALUES (1, 10, 1, 999, 'Gilde');
INSERT INTO shop_relations (shop_relations_ID, shop_ID) VALUES (1, 999);
INSERT INTO shop_relations (shop_relations_ID, shop_ID) VALUES (2, 1);
INSERT INTO items (id, item_name, price) VALUES (1, 'Testschwert', 10);
-- V49: price 0 means "no price" and becomes NULL.
INSERT INTO items (id, item_name, price) VALUES (2, 'Testseil', 0);
INSERT INTO shop_items (shop_ID, itemID, quantity) VALUES (1, 1, 3);
INSERT INTO npc_stats (npc_id, strength, dexterity, constitution, intelligence, wisdom, charisma) VALUES (1, 12, 11, 10, 9, 8, 13);

SET FOREIGN_KEY_CHECKS=1;

-- V9: a value outside -100..100 is limited (old value stays in the history); old relation text becomes a relation.
INSERT INTO reputation (id, faction, amount, location_id, fk_clan_id) VALUES (50, 'Alte Gilde', 250, NULL, 1);
INSERT INTO reputation_conflict (source_clan_id, target_clan_id, conflict_type, notes) VALUES (1, 2, 'Krieg um den Hafen', NULL);
