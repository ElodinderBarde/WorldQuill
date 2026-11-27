-- 1. References into the void. The old data used 0 for "none" and had no foreign key on these columns,
--    so V2 could not follow them when it renumbered the former location 0. Hibernate reports every such
--    reference as error ("Location 0 is filtered for association Clan.location"). They become "none".
UPDATE npc_clan k SET k.location_id = NULL
WHERE k.location_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM location l WHERE l.id = k.location_id);
UPDATE reputation r SET r.location_id = NULL
WHERE r.location_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM location l WHERE l.id = r.location_id);
UPDATE shop_relations r SET r.shop_ID = NULL
WHERE r.shop_ID IS NOT NULL AND NOT EXISTS (SELECT 1 FROM shop s WHERE s.shop_ID = r.shop_ID);

-- Foreign keys, so the database rejects such references from now on (only where none exists yet).
SET @rq_sql = (SELECT IF(COUNT(*) = 0,
        'ALTER TABLE npc_clan ADD CONSTRAINT fk_npc_clan_location FOREIGN KEY (location_id) REFERENCES location (id) ON DELETE SET NULL',
        'DO 0')
    FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'npc_clan' AND COLUMN_NAME = 'location_id'
      AND REFERENCED_TABLE_NAME = 'location');
PREPARE rq_statement FROM @rq_sql;
EXECUTE rq_statement;
DEALLOCATE PREPARE rq_statement;

SET @rq_sql = (SELECT IF(COUNT(*) = 0,
        'ALTER TABLE reputation ADD CONSTRAINT fk_reputation_location FOREIGN KEY (location_id) REFERENCES location (id) ON DELETE SET NULL',
        'DO 0')
    FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'reputation' AND COLUMN_NAME = 'location_id'
      AND REFERENCED_TABLE_NAME = 'location');
PREPARE rq_statement FROM @rq_sql;
EXECUTE rq_statement;
DEALLOCATE PREPARE rq_statement;

-- 2. Owner for the tables that hang on world data (V5 gave owner_id only to the main tables).
--    Without it a user saw foreign rows of these tables, and a foreign row that points to an
--    invisible location or shop failed like above.
SET @rq_default_owner = (SELECT id FROM app_users WHERE username = 'Elodin');

ALTER TABLE npc_stats ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE npc_family_relation ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE quest_npc ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE reputation ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE reputation_conflict ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE shop_items ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE shop_relations ADD COLUMN owner_id BIGINT NULL;

UPDATE npc_stats t LEFT JOIN npc n ON n.id = t.npc_id
SET t.owner_id = COALESCE(n.owner_id, @rq_default_owner);
UPDATE npc_family_relation t LEFT JOIN npc n ON n.id = t.source_npc_id
SET t.owner_id = COALESCE(n.owner_id, @rq_default_owner);
UPDATE quest_npc t LEFT JOIN quest q ON q.quest_ID = t.quest_id
SET t.owner_id = COALESCE(q.owner_id, @rq_default_owner);
UPDATE reputation t LEFT JOIN location l ON l.id = t.location_id LEFT JOIN npc_clan k ON k.id = t.fk_clan_id
SET t.owner_id = COALESCE(l.owner_id, k.owner_id, @rq_default_owner);
UPDATE reputation_conflict t LEFT JOIN npc_clan k ON k.id = t.source_clan_id
SET t.owner_id = COALESCE(k.owner_id, @rq_default_owner);
UPDATE shop_items t LEFT JOIN shop s ON s.shop_ID = t.shop_ID
SET t.owner_id = COALESCE(s.owner_id, @rq_default_owner);
UPDATE shop_relations t LEFT JOIN shop s ON s.shop_ID = t.shop_ID
SET t.owner_id = COALESCE(s.owner_id,
                          (SELECT MIN(n.owner_id) FROM npc n WHERE n.shop_relations_id = t.shop_relations_ID),
                          @rq_default_owner);

ALTER TABLE npc_stats MODIFY owner_id BIGINT NOT NULL, ADD INDEX idx_npc_stats_owner (owner_id),
    ADD CONSTRAINT fk_npc_stats_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE npc_family_relation MODIFY owner_id BIGINT NOT NULL, ADD INDEX idx_npc_family_relation_owner (owner_id),
    ADD CONSTRAINT fk_npc_family_relation_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE quest_npc MODIFY owner_id BIGINT NOT NULL, ADD INDEX idx_quest_npc_owner (owner_id),
    ADD CONSTRAINT fk_quest_npc_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE reputation MODIFY owner_id BIGINT NOT NULL, ADD INDEX idx_reputation_owner (owner_id),
    ADD CONSTRAINT fk_reputation_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE reputation_conflict MODIFY owner_id BIGINT NOT NULL, ADD INDEX idx_reputation_conflict_owner (owner_id),
    ADD CONSTRAINT fk_reputation_conflict_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE shop_items MODIFY owner_id BIGINT NOT NULL, ADD INDEX idx_shop_items_owner (owner_id),
    ADD CONSTRAINT fk_shop_items_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE shop_relations MODIFY owner_id BIGINT NOT NULL, ADD INDEX idx_shop_relations_owner (owner_id),
    ADD CONSTRAINT fk_shop_relations_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
