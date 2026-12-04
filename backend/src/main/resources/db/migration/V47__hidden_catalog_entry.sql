-- Monsters and items that a user hides in his catalog. The catalog (monster, items) is shared; the hiding is per user.
-- catalog: MONSTER (entry_id = monster.id) or ITEM (entry_id = items.id). No foreign key on entry_id: it points to one
-- of two tables. A hidden entry of a deleted catalog row is harmless (it hides nothing).
CREATE TABLE hidden_catalog_entry (
    id       BIGINT      NOT NULL AUTO_INCREMENT,
    owner_id BIGINT      NOT NULL,
    catalog  VARCHAR(10) NOT NULL,
    entry_id INT         NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_hidden_catalog_entry (owner_id, catalog, entry_id),
    CONSTRAINT fk_hidden_catalog_entry_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT chk_hidden_catalog_entry_catalog CHECK (catalog IN ('MONSTER', 'ITEM'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
