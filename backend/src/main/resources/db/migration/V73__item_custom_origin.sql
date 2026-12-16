-- Origin of a catalog item: the user who created it in the item board. NULL for official items, book items and items
-- from before this migration; the board shows these as "book" items. Deleting the user keeps his items in the catalog.
ALTER TABLE items
    ADD COLUMN created_by BIGINT NULL,
    ADD CONSTRAINT fk_items_created_by FOREIGN KEY (created_by) REFERENCES app_users (id) ON DELETE SET NULL;

-- Own name, own rarity and a private note of a user for a catalog item. The catalog stays unchanged for all other
-- users. NULL in item_name or rarity: the catalog value applies. A row without any value is deleted.
CREATE TABLE user_item_custom (
    id        BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id  BIGINT       NOT NULL,
    item_id   INT          NOT NULL,
    item_name VARCHAR(255) NULL,
    rarity    VARCHAR(255) NULL,
    note      TEXT         NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_item_custom (owner_id, item_id),
    CONSTRAINT fk_user_item_custom_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_user_item_custom_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
