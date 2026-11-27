-- Notes as single source (decision of 2026-11-27).
-- Before: shop, quest, npc_clan, city, village and npc had an own column "notes". At every start the
-- application copied these texts once into the notes folders (title = entity name, in a folder with
-- the same name). Afterwards both texts were edited independently and could differ.
-- After: worldnotes_note holds the text; the entity points to it with note_id. Notes of entities have
-- kind = 'ENTITY' and no folder; the World view shows them in the tree of the world data.
-- Nothing is lost: if copy and column differ, the note gets both texts; the old columns and the
-- removed copies stay in the tables zz_archiv_entity_notes and zz_archiv_synced_notes.

SET @rq_default_owner = (SELECT id FROM app_users WHERE username = 'Elodin');
SET @rq_separator = CONCAT(CHAR(10), CHAR(10), '---', CHAR(10));

-- 1. Note kind; content large enough for merged texts (the shop column was LONGTEXT).
ALTER TABLE worldnotes_note
    ADD COLUMN kind VARCHAR(10) NOT NULL DEFAULT 'FREE',
    ADD COLUMN rq_source VARCHAR(40) NULL,
    MODIFY content MEDIUMTEXT NULL,
    ADD INDEX idx_worldnotes_note_user_kind (user_id, kind);

-- 2. All entities with title, owner and old text.
CREATE TABLE rq_entity_note (
    entity_type  VARCHAR(10)  NOT NULL,
    entity_id    INT          NOT NULL,
    owner_id     BIGINT       NOT NULL,
    title        VARCHAR(255) NOT NULL,
    entity_notes LONGTEXT     NULL,
    note_id      BIGINT       NULL,
    PRIMARY KEY (entity_type, entity_id)
);

INSERT INTO rq_entity_note (entity_type, entity_id, owner_id, title, entity_notes)
SELECT 'shop', s.shop_ID, COALESCE(c.app_user_id, @rq_default_owner),
       COALESCE(NULLIF(s.name, ''), CONCAT('Shop ', s.shop_ID)), s.notes
FROM shop s LEFT JOIN campaign c ON c.campaign_Id = s.campaign_id;

INSERT INTO rq_entity_note (entity_type, entity_id, owner_id, title, entity_notes)
SELECT 'quest', q.quest_ID, COALESCE(c.app_user_id, @rq_default_owner),
       COALESCE(NULLIF(q.questname, ''), CONCAT('Quest ', q.quest_ID)), q.notes
FROM quest q LEFT JOIN campaign c ON c.campaign_Id = q.campaign_id;

INSERT INTO rq_entity_note (entity_type, entity_id, owner_id, title, entity_notes)
SELECT 'clan', k.id, COALESCE(c.app_user_id, @rq_default_owner),
       COALESCE(NULLIF(k.clan_name, ''), CONCAT('Clan ', k.id)), k.notes
FROM npc_clan k LEFT JOIN campaign c ON c.campaign_Id = k.campaign_id;

INSERT INTO rq_entity_note (entity_type, entity_id, owner_id, title, entity_notes)
SELECT 'city', ci.city_ID,
       COALESCE((SELECT MIN(c.app_user_id) FROM location l JOIN campaign c ON c.campaign_Id = l.campaign_id
                 WHERE l.city_id = ci.city_ID), @rq_default_owner),
       COALESCE(NULLIF(ci.city_name, ''), CONCAT('Stadt ', ci.city_ID)), ci.notes
FROM city ci;

INSERT INTO rq_entity_note (entity_type, entity_id, owner_id, title, entity_notes)
SELECT 'village', v.village_ID,
       COALESCE((SELECT MIN(c.app_user_id) FROM location l JOIN campaign c ON c.campaign_Id = l.campaign_id
                 WHERE l.village_id = v.village_ID), @rq_default_owner),
       COALESCE(NULLIF(v.village_name, ''), CONCAT('Dorf ', v.village_ID)), v.notes
FROM village v;

-- An existing npc.worldnote_id is kept when the note exists.
INSERT INTO rq_entity_note (entity_type, entity_id, owner_id, title, entity_notes, note_id)
SELECT 'npc', n.id, COALESCE(c.app_user_id, @rq_default_owner),
       CASE WHEN fn.first_name IS NOT NULL AND ln.last_name IS NOT NULL
            THEN CONCAT(fn.first_name, ' ', ln.last_name)
            ELSE COALESCE(fn.first_name, ln.last_name, CONCAT('NPC ', n.id)) END,
       n.notes,
       (SELECT w.id FROM worldnotes_note w WHERE w.id = n.worldnote_id)
FROM npc n
LEFT JOIN campaign c ON c.campaign_Id = n.campaign_id
LEFT JOIN npc_first_name fn ON fn.id = n.first_name_id
LEFT JOIN npc_last_name ln ON ln.id = n.last_name_id;

-- 3. Find the copy of the start sync: same owner, same title, in a folder with this name.
CREATE TABLE rq_copy_match AS
SELECT e.entity_type, e.entity_id, MIN(w.id) AS note_id
FROM rq_entity_note e
JOIN worldnotes_note w ON w.user_id = e.owner_id AND w.title = e.title
JOIN worldnotes_folder f ON f.id = w.folder_id AND f.name = e.title
WHERE e.note_id IS NULL
GROUP BY e.entity_type, e.entity_id;

UPDATE rq_entity_note e
JOIN rq_copy_match m ON m.entity_type = e.entity_type AND m.entity_id = e.entity_id
SET e.note_id = m.note_id;

-- The sync made only one copy per title. Entities with the same title: the first one keeps the copy.
CREATE TABLE rq_shared_note AS
SELECT note_id, MIN(CONCAT(entity_type, ':', LPAD(entity_id, 11, '0'))) AS keeper
FROM rq_entity_note
WHERE note_id IS NOT NULL
GROUP BY note_id
HAVING COUNT(*) > 1;

UPDATE rq_entity_note e
JOIN rq_shared_note s ON s.note_id = e.note_id
SET e.note_id = NULL
WHERE CONCAT(e.entity_type, ':', LPAD(e.entity_id, 11, '0')) <> s.keeper;

-- 4. Merge the texts into the found notes and take the notes out of the folders.
UPDATE worldnotes_note w
JOIN rq_entity_note e ON e.note_id = w.id
SET w.content = CASE
        WHEN TRIM(COALESCE(e.entity_notes, '')) = '' THEN w.content
        WHEN TRIM(COALESCE(w.content, '')) = '' OR w.content = e.entity_notes THEN e.entity_notes
        ELSE CONCAT(w.content, @rq_separator, e.entity_notes)
    END,
    w.kind = 'ENTITY',
    w.folder_id = NULL,
    w.updated_at = NOW(6);

-- 5. New notes for entities with text but without copy.
INSERT INTO worldnotes_note (title, content, user_id, kind, rq_source, created_at, updated_at, version)
SELECT e.title, e.entity_notes, e.owner_id, 'ENTITY', CONCAT(e.entity_type, ':', e.entity_id), NOW(6), NOW(6), 0
FROM rq_entity_note e
WHERE e.note_id IS NULL AND TRIM(COALESCE(e.entity_notes, '')) <> '';

UPDATE rq_entity_note e
JOIN worldnotes_note w ON w.rq_source = CONCAT(e.entity_type, ':', e.entity_id)
SET e.note_id = w.id;

-- 6. Archive the old columns, then replace them by note_id.
CREATE TABLE zz_archiv_entity_notes AS
SELECT entity_type, entity_id, title, entity_notes AS notes
FROM rq_entity_note
WHERE TRIM(COALESCE(entity_notes, '')) <> '';

ALTER TABLE shop ADD COLUMN note_id BIGINT NULL;
ALTER TABLE quest ADD COLUMN note_id BIGINT NULL;
ALTER TABLE npc_clan ADD COLUMN note_id BIGINT NULL;
ALTER TABLE city ADD COLUMN note_id BIGINT NULL;
ALTER TABLE village ADD COLUMN note_id BIGINT NULL;
ALTER TABLE npc CHANGE COLUMN worldnote_id note_id BIGINT NULL;

UPDATE shop t JOIN rq_entity_note e ON e.entity_type = 'shop' AND e.entity_id = t.shop_ID SET t.note_id = e.note_id;
UPDATE quest t JOIN rq_entity_note e ON e.entity_type = 'quest' AND e.entity_id = t.quest_ID SET t.note_id = e.note_id;
UPDATE npc_clan t JOIN rq_entity_note e ON e.entity_type = 'clan' AND e.entity_id = t.id SET t.note_id = e.note_id;
UPDATE city t JOIN rq_entity_note e ON e.entity_type = 'city' AND e.entity_id = t.city_ID SET t.note_id = e.note_id;
UPDATE village t JOIN rq_entity_note e ON e.entity_type = 'village' AND e.entity_id = t.village_ID SET t.note_id = e.note_id;
UPDATE npc t JOIN rq_entity_note e ON e.entity_type = 'npc' AND e.entity_id = t.id SET t.note_id = e.note_id;

ALTER TABLE shop DROP COLUMN notes,
    ADD UNIQUE KEY uq_shop_note (note_id),
    ADD CONSTRAINT fk_shop_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;
ALTER TABLE quest DROP COLUMN notes,
    ADD UNIQUE KEY uq_quest_note (note_id),
    ADD CONSTRAINT fk_quest_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;
ALTER TABLE npc_clan DROP COLUMN notes,
    ADD UNIQUE KEY uq_npc_clan_note (note_id),
    ADD CONSTRAINT fk_npc_clan_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;
ALTER TABLE city DROP COLUMN notes,
    ADD UNIQUE KEY uq_city_note (note_id),
    ADD CONSTRAINT fk_city_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;
ALTER TABLE village DROP COLUMN notes,
    ADD UNIQUE KEY uq_village_note (note_id),
    ADD CONSTRAINT fk_village_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;
ALTER TABLE npc DROP COLUMN notes,
    ADD UNIQUE KEY uq_npc_note (note_id),
    ADD CONSTRAINT fk_npc_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;

-- 7. Remove the generated clan member notes ("<NPC> (Clan: <Clan>)" in a folder below "Mitglieder").
--    The World view shows the members; the notes are archived with all columns.
CREATE TABLE zz_archiv_synced_notes AS
SELECT w.*
FROM worldnotes_note w
JOIN worldnotes_folder f ON f.id = w.folder_id
JOIN worldnotes_folder members ON members.id = f.parent_id AND members.name = 'Mitglieder'
WHERE w.kind = 'FREE' AND w.title LIKE '% (Clan: %)';

DELETE l FROM worldnotes_note_link l
JOIN zz_archiv_synced_notes a ON a.id = l.note_id OR a.id = l.target_note_id;
DELETE w FROM worldnotes_note w JOIN zz_archiv_synced_notes a ON a.id = w.id;

-- 8. Remove the folders of the old sync structure that are empty now (no notes, no subfolders).
--    Only folders with a generated name; folders of the user with other names stay.
CREATE TABLE rq_generated_folder_name (name VARCHAR(255) NOT NULL PRIMARY KEY);
INSERT IGNORE INTO rq_generated_folder_name (name)
VALUES ('Weltnotizen'), ('NPC'), ('Ortschaften'), ('Clans'), ('Städte'), ('Dörfer'), ('Sonstige'),
       ('Gebäude'), ('Quests'), ('Mitglieder');
INSERT IGNORE INTO rq_generated_folder_name (name) SELECT title FROM rq_entity_note;
INSERT IGNORE INTO rq_generated_folder_name (name) SELECT campaign_name FROM campaign WHERE campaign_name IS NOT NULL;
INSERT IGNORE INTO rq_generated_folder_name (name) SELECT name FROM shop_type WHERE name IS NOT NULL;
-- Clan member folders are named after the NPC.
INSERT IGNORE INTO rq_generated_folder_name (name) SELECT title FROM rq_entity_note WHERE entity_type = 'npc';

DELIMITER //
DROP PROCEDURE IF EXISTS rq_delete_empty_generated_folders //
CREATE PROCEDURE rq_delete_empty_generated_folders()
BEGIN
    DECLARE v_deleted INT DEFAULT 1;
    WHILE v_deleted > 0 DO
        DROP TABLE IF EXISTS rq_empty_folder;
        CREATE TABLE rq_empty_folder AS
        SELECT f.id
        FROM worldnotes_folder f
        JOIN rq_generated_folder_name g ON g.name = f.name
        WHERE NOT EXISTS (SELECT 1 FROM worldnotes_note w WHERE w.folder_id = f.id)
          AND NOT EXISTS (SELECT 1 FROM worldnotes_folder child WHERE child.parent_id = f.id);
        DELETE f FROM worldnotes_folder f JOIN rq_empty_folder e ON e.id = f.id;
        SET v_deleted = ROW_COUNT();
    END WHILE;
    DROP TABLE IF EXISTS rq_empty_folder;
END //
DELIMITER ;

CALL rq_delete_empty_generated_folders();
DROP PROCEDURE rq_delete_empty_generated_folders;

-- 9. Helper objects.
ALTER TABLE worldnotes_note DROP COLUMN rq_source;
DROP TABLE rq_generated_folder_name;
DROP TABLE rq_shared_note;
DROP TABLE rq_copy_match;
DROP TABLE rq_entity_note;
