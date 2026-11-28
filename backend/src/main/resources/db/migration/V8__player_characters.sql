-- Player characters of the DM (page "Players"). Import from a character sheet PDF or from a public
-- D&D Beyond character; the link is kept, so the character can be updated later.
-- Stored are numbers and names. Names of race, class, subclass, gender and background point to the shared
-- lookup tables; an unknown name extends the table (decision of 2026-11-27: "Namen sollen in der DB erweitert
-- oder aus DB-Werten bestehen"). Long English texts of the sheet (features, spells) are not stored.

-- race_ID has no AUTO_INCREMENT yet, so a new race could not be inserted. Same procedure as in V2.
DELIMITER //

DROP PROCEDURE IF EXISTS rq_add_auto_increment //
CREATE PROCEDURE rq_add_auto_increment(IN p_table VARCHAR(64), IN p_column VARCHAR(64))
BEGIN
    DECLARE v_done INT DEFAULT 0;
    DECLARE v_table VARCHAR(64);
    DECLARE v_constraint VARCHAR(64);
    DECLARE v_column VARCHAR(64);
    DECLARE v_update_rule VARCHAR(64);
    DECLARE v_delete_rule VARCHAR(64);
    DECLARE references_cursor CURSOR FOR
        SELECT table_name, constraint_name, column_name, update_rule, delete_rule FROM rq_referencing_fk;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    IF EXISTS (SELECT 1 FROM information_schema.COLUMNS
               WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = p_table AND COLUMN_NAME = p_column
                 AND EXTRA NOT LIKE '%auto_increment%') THEN

        DROP TEMPORARY TABLE IF EXISTS rq_referencing_fk;
        CREATE TEMPORARY TABLE rq_referencing_fk AS
        SELECT k.TABLE_NAME AS table_name, k.CONSTRAINT_NAME AS constraint_name, k.COLUMN_NAME AS column_name,
               r.UPDATE_RULE AS update_rule, r.DELETE_RULE AS delete_rule
        FROM information_schema.KEY_COLUMN_USAGE k
        JOIN information_schema.REFERENTIAL_CONSTRAINTS r
          ON r.CONSTRAINT_SCHEMA = k.CONSTRAINT_SCHEMA
         AND r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
         AND r.TABLE_NAME = k.TABLE_NAME
        WHERE k.TABLE_SCHEMA = DATABASE()
          AND k.REFERENCED_TABLE_NAME = p_table AND k.REFERENCED_COLUMN_NAME = p_column;

        OPEN references_cursor;
        drop_loop: LOOP
            FETCH references_cursor INTO v_table, v_constraint, v_column, v_update_rule, v_delete_rule;
            IF v_done = 1 THEN
                LEAVE drop_loop;
            END IF;
            SET @rq_sql = CONCAT('ALTER TABLE `', v_table, '` DROP FOREIGN KEY `', v_constraint, '`');
            PREPARE rq_statement FROM @rq_sql;
            EXECUTE rq_statement;
            DEALLOCATE PREPARE rq_statement;
        END LOOP;
        CLOSE references_cursor;

        SET @rq_sql = CONCAT('SELECT COUNT(*) INTO @rq_zero_rows FROM `', p_table, '` WHERE `', p_column, '` = 0');
        PREPARE rq_statement FROM @rq_sql;
        EXECUTE rq_statement;
        DEALLOCATE PREPARE rq_statement;
        IF @rq_zero_rows > 0 THEN
            SET @rq_sql = CONCAT('SELECT COALESCE(MAX(`', p_column, '`), 0) + 1 INTO @rq_new_id FROM `', p_table, '`');
            PREPARE rq_statement FROM @rq_sql;
            EXECUTE rq_statement;
            DEALLOCATE PREPARE rq_statement;

            -- Without checks: a column can have a second foreign key to another column of the same table
            -- (quest.questlocation -> location.questlocation); V6 removes that key afterwards.
            SET @rq_fk_checks = @@SESSION.foreign_key_checks;
            SET SESSION foreign_key_checks = 0;
            SET v_done = 0;
            OPEN references_cursor;
            renumber_loop: LOOP
                FETCH references_cursor INTO v_table, v_constraint, v_column, v_update_rule, v_delete_rule;
                IF v_done = 1 THEN
                    LEAVE renumber_loop;
                END IF;
                SET @rq_sql = CONCAT('UPDATE `', v_table, '` SET `', v_column, '` = ', @rq_new_id,
                                     ' WHERE `', v_column, '` = 0');
                PREPARE rq_statement FROM @rq_sql;
                EXECUTE rq_statement;
                DEALLOCATE PREPARE rq_statement;
            END LOOP;
            CLOSE references_cursor;

            SET @rq_sql = CONCAT('UPDATE `', p_table, '` SET `', p_column, '` = ', @rq_new_id,
                                 ' WHERE `', p_column, '` = 0');
            PREPARE rq_statement FROM @rq_sql;
            EXECUTE rq_statement;
            DEALLOCATE PREPARE rq_statement;
            SET SESSION foreign_key_checks = @rq_fk_checks;
        END IF;

        SET @rq_sql = CONCAT('ALTER TABLE `', p_table, '` MODIFY `', p_column, '` INT NOT NULL AUTO_INCREMENT');
        PREPARE rq_statement FROM @rq_sql;
        EXECUTE rq_statement;
        DEALLOCATE PREPARE rq_statement;

        SET v_done = 0;
        OPEN references_cursor;
        add_loop: LOOP
            FETCH references_cursor INTO v_table, v_constraint, v_column, v_update_rule, v_delete_rule;
            IF v_done = 1 THEN
                LEAVE add_loop;
            END IF;
            SET @rq_sql = CONCAT('ALTER TABLE `', v_table, '` ADD CONSTRAINT `', v_constraint,
                                 '` FOREIGN KEY (`', v_column, '`) REFERENCES `', p_table, '` (`', p_column, '`)',
                                 ' ON UPDATE ', v_update_rule, ' ON DELETE ', v_delete_rule);
            PREPARE rq_statement FROM @rq_sql;
            EXECUTE rq_statement;
            DEALLOCATE PREPARE rq_statement;
        END LOOP;
        CLOSE references_cursor;
        DROP TEMPORARY TABLE rq_referencing_fk;
    END IF;
END //

DELIMITER ;

CALL rq_add_auto_increment('race', 'race_ID');
DROP PROCEDURE rq_add_auto_increment;

CREATE TABLE player_character (
    id                   BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id             BIGINT       NOT NULL,
    character_name       VARCHAR(100) NOT NULL,
    player_name          VARCHAR(100) NULL,
    race_id              INT          NULL,
    class_id             INT          NULL,
    subclass_id          INT          NULL,
    gender_id            INT          NULL,
    background_id        INT          NULL,
    character_level      INT          NOT NULL DEFAULT 1,
    age                  INT          NULL,
    strength             INT          NOT NULL DEFAULT 10,
    dexterity            INT          NOT NULL DEFAULT 10,
    constitution         INT          NOT NULL DEFAULT 10,
    intelligence         INT          NOT NULL DEFAULT 10,
    wisdom               INT          NOT NULL DEFAULT 10,
    charisma             INT          NOT NULL DEFAULT 10,
    max_hit_points       INT          NULL,
    current_hit_points   INT          NULL,
    temporary_hit_points INT          NOT NULL DEFAULT 0,
    armor_class          INT          NULL,
    speed_feet           INT          NULL,
    initiative_bonus     INT          NULL,
    proficiency_bonus    INT          NULL,
    passive_perception   INT          NULL,
    import_source        VARCHAR(20)  NOT NULL,
    source_url           VARCHAR(255) NULL,
    avatar_url           VARCHAR(500) NULL,
    imported_at          DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_player_character_owner_source (owner_id, source_url),
    KEY idx_player_character_owner (owner_id),
    CONSTRAINT fk_player_character_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_player_character_race FOREIGN KEY (race_id) REFERENCES race (race_ID) ON DELETE SET NULL,
    CONSTRAINT fk_player_character_class FOREIGN KEY (class_id) REFERENCES npc_class (id) ON DELETE SET NULL,
    CONSTRAINT fk_player_character_subclass FOREIGN KEY (subclass_id) REFERENCES npc_subclass (id) ON DELETE SET NULL,
    CONSTRAINT fk_player_character_gender FOREIGN KEY (gender_id) REFERENCES npc_gender (id) ON DELETE SET NULL,
    CONSTRAINT fk_player_character_background FOREIGN KEY (background_id) REFERENCES npc_background (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Attacks and actions for the overview: name, kind and numbers. The damage type is a code (PIERCING ...);
-- the frontend shows it in German.
CREATE TABLE player_character_action (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id     BIGINT       NOT NULL,
    character_id BIGINT       NOT NULL,
    position     INT          NOT NULL,
    kind         VARCHAR(20)  NOT NULL,
    name         VARCHAR(100) NOT NULL,
    attack_bonus INT          NULL,
    damage_dice  VARCHAR(30)  NULL,
    damage_type  VARCHAR(20)  NULL,
    PRIMARY KEY (id),
    KEY idx_player_character_action_owner (owner_id),
    CONSTRAINT fk_player_character_action_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_player_character_action_character FOREIGN KEY (character_id) REFERENCES player_character (id)
        ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
