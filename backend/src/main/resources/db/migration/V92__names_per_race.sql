-- A first name or last name may exist once per race (first name: per race and gender).
-- Before, the text was unique for all races: a hand-typed name of another race could not be saved,
-- and the form used the entry of the other race (the NPC save then failed).
-- The unique index came from the old schema (@Column unique), its name is unknown: find it by column.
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

CALL rq_drop_unique_on('npc_first_name', 'first_name');
CALL rq_drop_unique_on('npc_last_name', 'last_name');
DROP PROCEDURE rq_drop_unique_on;

-- No new unique key: older data may hold the same name twice in one race. The forms reuse an entry of the
-- same race, so new duplicates do not occur. The index keeps the search by name fast.
ALTER TABLE npc_first_name ADD INDEX idx_npc_first_name_name (first_name);
ALTER TABLE npc_last_name ADD INDEX idx_npc_last_name_name (last_name);
