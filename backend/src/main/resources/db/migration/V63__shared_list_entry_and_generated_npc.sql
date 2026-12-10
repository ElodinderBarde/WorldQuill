-- Admin: who added an entry to a shared list (names, looks, talking styles ...) and whether the admin hid it.
-- A hidden entry stays visible for its creator and for every NPC that uses it; the other users no longer see it.
-- Entries from before V63 have no row (creator unknown, visible). The admin hides them with created_by NULL.
CREATE TABLE shared_list_entry (
    list_key   VARCHAR(40) NOT NULL,
    entry_id   INT         NOT NULL,
    created_by BIGINT      NULL,
    hidden     BOOLEAN     NOT NULL DEFAULT FALSE,
    PRIMARY KEY (list_key, entry_id),
    KEY ix_shared_list_entry_creator (created_by),
    CONSTRAINT fk_shared_list_entry_creator FOREIGN KEY (created_by) REFERENCES app_users (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Statistics of the testers: NPCs that the generator created (also staff of published maps). Older NPCs: FALSE.
ALTER TABLE npc ADD COLUMN from_generator BOOLEAN NOT NULL DEFAULT FALSE;
