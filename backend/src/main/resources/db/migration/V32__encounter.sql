-- Prepared encounters of the DM. Hierarchy: category > encounter > waves > groups; category and quest are optional.
-- waves: JSON array [{ "name": "...", "groups": [{ "name", "monsterId", "count", "hitPoints", "armorClass",
-- "initiativeBonus" }] }]. An encounter is always read and written as a whole, so the waves need no own tables.
-- hitPoints: fixed number ("11") or dice notation ("2d8+4"); every monster rolls its own hit points.
CREATE TABLE encounter_category (
    id       INT         NOT NULL AUTO_INCREMENT,
    owner_id BIGINT      NOT NULL,
    name     VARCHAR(60) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_encounter_category_name (owner_id, name),
    CONSTRAINT fk_encounter_category_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE encounter (
    id          INT         NOT NULL AUTO_INCREMENT,
    owner_id    BIGINT      NOT NULL,
    category_id INT         NULL,
    quest_id    INT         NULL,
    name        VARCHAR(80) NOT NULL,
    waves       JSON        NOT NULL,
    PRIMARY KEY (id),
    KEY ix_encounter_category (category_id),
    KEY ix_encounter_quest (quest_id),
    CONSTRAINT fk_encounter_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_encounter_category FOREIGN KEY (category_id) REFERENCES encounter_category (id) ON DELETE SET NULL,
    CONSTRAINT fk_encounter_quest FOREIGN KEY (quest_id) REFERENCES quest (quest_ID) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
