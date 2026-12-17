-- V2 archived npc_armorclass with RENAME TABLE. RENAME keeps the foreign key fk_npc (npc_id -> npc.id) without an
-- ON DELETE rule. An NPC with a row in the archive table could not be deleted ("Npc loeschen loest Fehler aus").
-- The archive is not used by the application: only the foreign key goes, the rows stay.
-- Dynamic SQL: a database that never had the legacy table (or has no such key) is left as it is.
SET @v82_drop_fk = (
    SELECT IF(COUNT(*) = 0, 'DO 0',
              'ALTER TABLE `zz_archiv_npc_armorclass` DROP FOREIGN KEY `fk_npc`')
    FROM information_schema.REFERENTIAL_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'zz_archiv_npc_armorclass'
      AND CONSTRAINT_NAME = 'fk_npc');

PREPARE v82_statement FROM @v82_drop_fk;
EXECUTE v82_statement;
DEALLOCATE PREPARE v82_statement;
