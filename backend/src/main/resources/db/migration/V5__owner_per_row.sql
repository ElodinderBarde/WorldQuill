-- Every user sees and edits only his own world (decision of 2026-11-27).
-- The world tables get owner_id (= app_users.id). Hibernate uses it as tenant id (@TenantId):
-- it adds "owner_id = <current user>" to every query and load, and sets it on every insert.
-- The owner comes from the campaign; rows without campaign take it over the location, the clan or the shop,
-- the rest goes to the default user (like the campaigns without owner in V3).
-- Catalogs (items, monster, npc_* attributes) stay shared by all users.

SET @rq_default_owner = (SELECT id FROM app_users WHERE username = 'Elodin');

ALTER TABLE location ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE city ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE village ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE shop ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE npc_clan ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE quest ADD COLUMN owner_id BIGINT NULL;
ALTER TABLE npc ADD COLUMN owner_id BIGINT NULL;

UPDATE location l LEFT JOIN campaign c ON c.campaign_Id = l.campaign_id
SET l.owner_id = COALESCE(c.app_user_id, @rq_default_owner);

UPDATE city ci
SET ci.owner_id = COALESCE((SELECT MIN(l.owner_id) FROM location l WHERE l.city_id = ci.city_ID), @rq_default_owner);

UPDATE village v
SET v.owner_id = COALESCE((SELECT MIN(l.owner_id) FROM location l WHERE l.village_id = v.village_ID), @rq_default_owner);

UPDATE shop s
LEFT JOIN campaign c ON c.campaign_Id = s.campaign_id
LEFT JOIN location l ON l.id = s.location_ID
SET s.owner_id = COALESCE(c.app_user_id, l.owner_id, @rq_default_owner);

UPDATE npc_clan k
LEFT JOIN campaign c ON c.campaign_Id = k.campaign_id
LEFT JOIN location l ON l.id = k.location_id
SET k.owner_id = COALESCE(c.app_user_id, l.owner_id, @rq_default_owner);

UPDATE quest q
LEFT JOIN campaign c ON c.campaign_Id = q.campaign_id
LEFT JOIN location l ON l.id = q.questlocation
SET q.owner_id = COALESCE(c.app_user_id, l.owner_id, @rq_default_owner);

UPDATE npc n
LEFT JOIN campaign c ON c.campaign_Id = n.campaign_id
LEFT JOIN npc_clan k ON k.id = n.clan_id
LEFT JOIN shop_relations r ON r.shop_relations_ID = n.shop_relations_id
LEFT JOIN shop s ON s.shop_ID = r.shop_ID
SET n.owner_id = COALESCE(c.app_user_id, k.owner_id, s.owner_id, @rq_default_owner);

ALTER TABLE location MODIFY owner_id BIGINT NOT NULL,
    ADD INDEX idx_location_owner (owner_id),
    ADD CONSTRAINT fk_location_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE city MODIFY owner_id BIGINT NOT NULL,
    ADD CONSTRAINT fk_city_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE village MODIFY owner_id BIGINT NOT NULL,
    ADD CONSTRAINT fk_village_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE shop MODIFY owner_id BIGINT NOT NULL,
    ADD INDEX idx_shop_owner (owner_id),
    ADD CONSTRAINT fk_shop_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE npc_clan MODIFY owner_id BIGINT NOT NULL,
    ADD INDEX idx_npc_clan_owner (owner_id),
    ADD CONSTRAINT fk_npc_clan_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE quest MODIFY owner_id BIGINT NOT NULL,
    ADD INDEX idx_quest_owner (owner_id),
    ADD CONSTRAINT fk_quest_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);
ALTER TABLE npc MODIFY owner_id BIGINT NOT NULL,
    ADD CONSTRAINT fk_npc_owner FOREIGN KEY (owner_id) REFERENCES app_users (id);

-- Names were unique for all users; now they are unique per owner.
DELIMITER //
DROP PROCEDURE IF EXISTS rq_drop_unique_on //
CREATE PROCEDURE rq_drop_unique_on(IN p_table VARCHAR(64), IN p_columns VARCHAR(255))
BEGIN
    DECLARE v_done INT DEFAULT 0;
    DECLARE v_index VARCHAR(64);
    DECLARE indexes CURSOR FOR SELECT index_name FROM rq_unique_index;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    DROP TEMPORARY TABLE IF EXISTS rq_unique_index;
    CREATE TEMPORARY TABLE rq_unique_index AS
    SELECT INDEX_NAME AS index_name
    FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = p_table AND NON_UNIQUE = 0 AND INDEX_NAME <> 'PRIMARY'
    GROUP BY INDEX_NAME
    HAVING GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) = p_columns;

    OPEN indexes;
    drop_loop: LOOP
        FETCH indexes INTO v_index;
        IF v_done = 1 THEN
            LEAVE drop_loop;
        END IF;
        SET @rq_sql = CONCAT('ALTER TABLE `', p_table, '` DROP INDEX `', v_index, '`');
        PREPARE rq_statement FROM @rq_sql;
        EXECUTE rq_statement;
        DEALLOCATE PREPARE rq_statement;
    END LOOP;
    CLOSE indexes;
    DROP TEMPORARY TABLE rq_unique_index;
END //
DELIMITER ;

-- The foreign key on npc.first_name_id uses the old unique index; it needs an own index first.
ALTER TABLE npc ADD INDEX idx_npc_first_name (first_name_id);
CALL rq_drop_unique_on('city', 'city_name');
CALL rq_drop_unique_on('village', 'village_name');
CALL rq_drop_unique_on('npc', 'first_name_id,last_name_id');
DROP PROCEDURE rq_drop_unique_on;

ALTER TABLE city ADD UNIQUE KEY uq_city_owner_name (owner_id, city_name);
ALTER TABLE village ADD UNIQUE KEY uq_village_owner_name (owner_id, village_name);
ALTER TABLE npc ADD UNIQUE KEY uq_npc_owner_name (owner_id, first_name_id, last_name_id);
