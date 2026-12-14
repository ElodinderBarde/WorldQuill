-- Publishing a map settles households in its dwellings and plans the day of its NPCs (MapPublication).

-- Dwelling with a household: the family name (label "Wohnhaus Familie X"); null for every other stamp.
ALTER TABLE drawn_map_publication_link ADD COLUMN household_name VARCHAR(80) NULL;

-- A layer that the place map hides until the user shows it (layer "Wohnhäuser" of the published dwellings).
ALTER TABLE map_layer ADD COLUMN hidden_by_default BOOLEAN NOT NULL DEFAULT FALSE;

-- Customer roles of generated guests: inhabitants are regulars of their favourite shop, travellers stay at an inn.
INSERT INTO shop_customer (position)
SELECT 'Stammgast' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM shop_customer WHERE position = 'Stammgast');

INSERT INTO shop_customer (position)
SELECT 'Reisender' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM shop_customer WHERE position = 'Reisender');

-- List "Tagesablauf" of the settlement rules: own rule of a user per shop type; without a row the code default applies.
CREATE TABLE day_routine_rule (
    id           BIGINT      NOT NULL AUTO_INCREMENT,
    owner_id     BIGINT      NOT NULL,
    shop_type_id INT         NOT NULL,
    work_times   VARCHAR(40) NOT NULL,
    guest_times  VARCHAR(40) NOT NULL,
    guest_weight INT         NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uq_day_routine_rule UNIQUE (owner_id, shop_type_id),
    CONSTRAINT fk_day_routine_rule_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_day_routine_rule_shop_type FOREIGN KEY (shop_type_id) REFERENCES shop_type (shop_type_ID) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
