-- quest.questlocation pointed with a foreign key to location.questlocation, a second number of the location
-- that was equal to location.id. V2 gave the former location 0 a new id; its second number stayed 0,
-- so the quest that used 0 lost its location. The entity Location also read the second number wrongly as
-- a reference to a quest (EntityFilterException "Quest ... is filtered for association Location.questlocation").
-- After this migration a quest refers to location.id directly and the second number is gone.

-- 1. Remove every foreign key on quest.questlocation (the old one points to location.questlocation).
SET @rq_sql = (SELECT IF(COUNT(*) = 0, 'DO 0',
                   CONCAT('ALTER TABLE quest ', GROUP_CONCAT(CONCAT('DROP FOREIGN KEY `', CONSTRAINT_NAME, '`'))))
               FROM information_schema.KEY_COLUMN_USAGE
               WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'quest' AND COLUMN_NAME = 'questlocation'
                 AND REFERENCED_TABLE_NAME IS NOT NULL);
PREPARE rq_statement FROM @rq_sql;
EXECUTE rq_statement;
DEALLOCATE PREPARE rq_statement;

-- 2. A quest that uses the second number of a location gets the id of this location.
UPDATE quest q
JOIN location l ON l.questlocation = q.questlocation AND l.id <> l.questlocation
SET q.questlocation = l.id;

-- References to a location that does not exist mean "no location" (the old code used 0 for that).
UPDATE quest q
SET q.questlocation = NULL
WHERE q.questlocation IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM location l WHERE l.id = q.questlocation);

-- 3. Foreign key on the id of the location.
ALTER TABLE quest
    ADD CONSTRAINT fk_quest_location FOREIGN KEY (questlocation) REFERENCES location (id) ON DELETE SET NULL;

-- 4. The second number is not needed any more.
ALTER TABLE location DROP COLUMN questlocation;
