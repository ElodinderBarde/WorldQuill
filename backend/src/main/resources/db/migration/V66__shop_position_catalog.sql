-- One catalog of shop positions: shop_employee. job_position (V57) and shop_employee had the same meaning.
-- owner_id NULL = global position (only an admin changes it); owner_id set = own position of that user.
-- The global positions come from job_position; the old shop_employee rows become own positions:
--   a) name equal to a job position (collation: case and accents ignored, outer spaces ignored): merged into the
--      global row of that name; the shop relations follow, the old row is deleted.
--   b) used by the shop relations of several users: the user with the lowest id keeps the row, every other user gets
--      a copy; the shop relations of each user follow to his row.
--   c) used by one user: this user owns the row.
--   d) used by nobody: owned by the first admin (lowest app_users.id with role ADMIN); without admin deleted.
--   e) job positions without old row: global rows (covered by the first insert below).
-- Duplicate names of one user (e.g. "Fischer" and "fischer ") are merged into the row with the lowest id.
-- The junction shop_type_job_position becomes shop_type_position (global positions only).
-- Helper tables v66_*, the helper column v66_source_id and the old tables are dropped at the end.

-- The legacy schema has UNIQUE KEY `position` (position): a global row "Wirt" next to the old row "Wirt" and one own
-- copy per user need the same name several times. The use case checks the names per user from now on.
ALTER TABLE shop_employee
    DROP INDEX `position`,
    ADD COLUMN owner_id BIGINT NULL,
    ADD COLUMN v66_source_id INT NULL,
    ADD INDEX idx_shop_employee_owner (owner_id),
    ADD CONSTRAINT fk_shop_employee_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE;

-- Rows that existed before this migration; every row inserted below is not in this list.
CREATE TABLE v66_legacy_position (
    shop_employee_ID INT NOT NULL,
    PRIMARY KEY (shop_employee_ID)
) ENGINE = InnoDB;

INSERT INTO v66_legacy_position (shop_employee_ID)
SELECT shop_employee_ID FROM shop_employee;

-- e) and the target of a): one global row per job position.
CREATE TABLE v66_global_position (
    job_position_id  INT NOT NULL,
    shop_employee_ID INT NOT NULL,
    PRIMARY KEY (job_position_id)
) ENGINE = InnoDB;

INSERT INTO shop_employee (position, owner_id, v66_source_id)
SELECT name, NULL, id FROM job_position ORDER BY id;

INSERT INTO v66_global_position (job_position_id, shop_employee_ID)
SELECT e.v66_source_id, e.shop_employee_ID
FROM shop_employee e
WHERE e.v66_source_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM v66_legacy_position l WHERE l.shop_employee_ID = e.shop_employee_ID);

UPDATE shop_employee SET v66_source_id = NULL WHERE v66_source_id IS NOT NULL;

-- a) Old rows with the name of a job position. MIN: one target per old row, even if two names match.
CREATE TABLE v66_legacy_to_global (
    legacy_id INT NOT NULL,
    global_id INT NOT NULL,
    PRIMARY KEY (legacy_id)
) ENGINE = InnoDB;

INSERT INTO v66_legacy_to_global (legacy_id, global_id)
SELECT l.shop_employee_ID, MIN(g.shop_employee_ID)
FROM v66_legacy_position l
JOIN shop_employee e ON e.shop_employee_ID = l.shop_employee_ID
JOIN job_position j ON j.name = TRIM(e.position)
JOIN v66_global_position g ON g.job_position_id = j.id
GROUP BY l.shop_employee_ID;

UPDATE shop_relations r
JOIN v66_legacy_to_global m ON m.legacy_id = r.shop_employee_ID
SET r.shop_employee_ID = m.global_id;

DELETE e FROM shop_employee e
JOIN v66_legacy_to_global m ON m.legacy_id = e.shop_employee_ID;

DELETE l FROM v66_legacy_position l
JOIN v66_legacy_to_global m ON m.legacy_id = l.shop_employee_ID;

-- b) and c) The users of each remaining old row (owner of the shop relation).
CREATE TABLE v66_custom_copy (
    legacy_id INT    NOT NULL,
    owner_id  BIGINT NOT NULL,
    copy_id   INT    NULL,
    PRIMARY KEY (legacy_id, owner_id)
) ENGINE = InnoDB;

INSERT INTO v66_custom_copy (legacy_id, owner_id)
SELECT DISTINCT r.shop_employee_ID, r.owner_id
FROM shop_relations r
JOIN v66_legacy_position l ON l.shop_employee_ID = r.shop_employee_ID;

-- The user with the lowest id keeps the old row.
UPDATE shop_employee e
JOIN (SELECT legacy_id, MIN(owner_id) AS first_owner_id FROM v66_custom_copy GROUP BY legacy_id) f
    ON f.legacy_id = e.shop_employee_ID
SET e.owner_id = f.first_owner_id;

UPDATE v66_custom_copy c
JOIN shop_employee e ON e.shop_employee_ID = c.legacy_id AND e.owner_id = c.owner_id
SET c.copy_id = c.legacy_id;

-- Every other user gets a copy.
INSERT INTO shop_employee (position, owner_id, v66_source_id)
SELECT e.position, c.owner_id, c.legacy_id
FROM v66_custom_copy c
JOIN shop_employee e ON e.shop_employee_ID = c.legacy_id
WHERE c.copy_id IS NULL;

UPDATE v66_custom_copy c
JOIN shop_employee e ON e.v66_source_id = c.legacy_id AND e.owner_id = c.owner_id
SET c.copy_id = e.shop_employee_ID
WHERE c.copy_id IS NULL;

UPDATE shop_relations r
JOIN v66_custom_copy c ON c.legacy_id = r.shop_employee_ID AND c.owner_id = r.owner_id
SET r.shop_employee_ID = c.copy_id
WHERE c.copy_id <> c.legacy_id;

-- d) Unused old rows: first admin; without admin the row is deleted.
SET @v66_first_admin_id = (SELECT MIN(id) FROM app_users WHERE role = 'ADMIN');

UPDATE shop_employee e
JOIN v66_legacy_position l ON l.shop_employee_ID = e.shop_employee_ID
SET e.owner_id = @v66_first_admin_id
WHERE e.owner_id IS NULL;

DELETE e FROM shop_employee e
JOIN v66_legacy_position l ON l.shop_employee_ID = e.shop_employee_ID
WHERE e.owner_id IS NULL;

-- Own names are unique per user: duplicates (collation, outer spaces ignored) go into the row with the lowest id.
CREATE TABLE v66_custom_duplicate (
    duplicate_id INT NOT NULL,
    keep_id      INT NOT NULL,
    PRIMARY KEY (duplicate_id)
) ENGINE = InnoDB;

INSERT INTO v66_custom_duplicate (duplicate_id, keep_id)
SELECT e.shop_employee_ID, k.keep_id
FROM shop_employee e
JOIN (SELECT owner_id, TRIM(position) AS trimmed_position, MIN(shop_employee_ID) AS keep_id
      FROM shop_employee
      WHERE owner_id IS NOT NULL AND position IS NOT NULL
      GROUP BY owner_id, TRIM(position)) k
    ON k.owner_id = e.owner_id AND k.trimmed_position = TRIM(e.position)
WHERE e.shop_employee_ID <> k.keep_id;

UPDATE shop_relations r
JOIN v66_custom_duplicate d ON d.duplicate_id = r.shop_employee_ID
SET r.shop_employee_ID = d.keep_id;

DELETE e FROM shop_employee e
JOIN v66_custom_duplicate d ON d.duplicate_id = e.shop_employee_ID;

-- Shop type -> global positions.
CREATE TABLE shop_type_position (
    shop_type_ID     INT NOT NULL,
    shop_employee_ID INT NOT NULL,
    PRIMARY KEY (shop_type_ID, shop_employee_ID),
    INDEX idx_shop_type_position_position (shop_employee_ID),
    CONSTRAINT fk_stp_shop_type FOREIGN KEY (shop_type_ID) REFERENCES shop_type (shop_type_ID) ON DELETE CASCADE,
    CONSTRAINT fk_stp_position FOREIGN KEY (shop_employee_ID) REFERENCES shop_employee (shop_employee_ID) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO shop_type_position (shop_type_ID, shop_employee_ID)
SELECT l.shop_type_ID, g.shop_employee_ID
FROM shop_type_job_position l
JOIN v66_global_position g ON g.job_position_id = l.job_position_id;

DROP TABLE shop_type_job_position;
DROP TABLE job_position;

ALTER TABLE shop_employee DROP COLUMN v66_source_id;
DROP TABLE v66_custom_duplicate;
DROP TABLE v66_custom_copy;
DROP TABLE v66_legacy_to_global;
DROP TABLE v66_global_position;
DROP TABLE v66_legacy_position;
