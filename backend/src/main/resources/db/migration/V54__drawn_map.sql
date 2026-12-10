-- Map Maker: one row per map. The drawing itself is a versioned JSON document (field schemaVersion).
-- Status DRAFT or LIVE. A draft of a live map points to it with draft_of_id; publishing copies the draft
-- into the live map and removes the draft (one transaction). Drafts never expire.
-- Merge into RealmQuill: renumber to the next free version (V54 or later).
CREATE TABLE drawn_map (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id        BIGINT       NOT NULL,
    name            VARCHAR(120) NOT NULL,
    map_type        VARCHAR(20)  NOT NULL,
    status          VARCHAR(10)  NOT NULL,
    draft_of_id     BIGINT       NULL,
    place_id        BIGINT       NULL,
    world_id        BIGINT       NULL,
    document        JSON         NOT NULL,
    preview_key     VARCHAR(80)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    created_at      TIMESTAMP(6) NOT NULL,
    updated_at      TIMESTAMP(6) NOT NULL,
    published_at    TIMESTAMP(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_drawn_map_draft_of FOREIGN KEY (draft_of_id) REFERENCES drawn_map (id) ON DELETE CASCADE,
    CONSTRAINT uq_drawn_map_draft_of UNIQUE (draft_of_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
CREATE INDEX ix_drawn_map_owner ON drawn_map (owner_id, status);
