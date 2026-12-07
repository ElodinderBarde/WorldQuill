-- Version of an NPC for optimistic locking (JPA @Version). The Android app sends the version it read (If-Match);
-- the server refuses the change with 409 if the NPC changed in between. Existing rows start at 0.
ALTER TABLE npc
    ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
