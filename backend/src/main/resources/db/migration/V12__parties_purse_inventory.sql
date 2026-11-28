-- Parties of player characters, purses (copper, silver, electrum, gold, platinum) and inventories.
-- A party has its own purse (group cash) and inventory; a character belongs to at most one party.
-- An inventory row belongs either to a character or to a party, and is an item of the catalog or a free text.

CREATE TABLE party (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT       NOT NULL,
    name       VARCHAR(100) NOT NULL,
    copper     INT          NOT NULL DEFAULT 0,
    silver     INT          NOT NULL DEFAULT 0,
    electrum   INT          NOT NULL DEFAULT 0,
    gold       INT          NOT NULL DEFAULT 0,
    platinum   INT          NOT NULL DEFAULT 0,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_party_owner_name (owner_id, name),
    CONSTRAINT fk_party_owner FOREIGN KEY (owner_id) REFERENCES app_users (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

ALTER TABLE player_character
    ADD COLUMN party_id           BIGINT     NULL,
    ADD COLUMN player_name_custom TINYINT(1) NOT NULL DEFAULT 0,
    ADD COLUMN copper             INT        NOT NULL DEFAULT 0,
    ADD COLUMN silver             INT        NOT NULL DEFAULT 0,
    ADD COLUMN electrum           INT        NOT NULL DEFAULT 0,
    ADD COLUMN gold               INT        NOT NULL DEFAULT 0,
    ADD COLUMN platinum           INT        NOT NULL DEFAULT 0,
    ADD CONSTRAINT fk_player_character_party FOREIGN KEY (party_id) REFERENCES party (id) ON DELETE SET NULL;

CREATE TABLE inventory_item (
    id                  BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id            BIGINT       NOT NULL,
    player_character_id BIGINT       NULL,
    party_id            BIGINT       NULL,
    item_id             INT          NULL,
    custom_name         VARCHAR(100) NULL,
    quantity            INT          NOT NULL DEFAULT 1,
    note                VARCHAR(255) NULL,
    PRIMARY KEY (id),
    KEY idx_inventory_item_owner (owner_id),
    CONSTRAINT fk_inventory_item_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_inventory_item_character FOREIGN KEY (player_character_id) REFERENCES player_character (id) ON DELETE CASCADE,
    CONSTRAINT fk_inventory_item_party FOREIGN KEY (party_id) REFERENCES party (id) ON DELETE CASCADE,
    CONSTRAINT fk_inventory_item_item FOREIGN KEY (item_id) REFERENCES items (id),
    CONSTRAINT ck_inventory_item_holder CHECK ((player_character_id IS NULL) <> (party_id IS NULL)),
    CONSTRAINT ck_inventory_item_content CHECK (item_id IS NOT NULL OR custom_name IS NOT NULL),
    CONSTRAINT ck_inventory_item_quantity CHECK (quantity > 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
