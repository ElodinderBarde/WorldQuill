-- Asset library of the Map Maker. owner_id NULL = system asset (shipped SVG files), otherwise the user's own asset.
-- The logical key stays stable; a new file creates a new revision, and all maps show the new picture.
-- Files lie in the file system (app.maps.files-directory), the table holds only the key.
CREATE TABLE map_asset (
    id                  BIGINT       NOT NULL AUTO_INCREMENT,
    logical_key         VARCHAR(80)  NOT NULL,
    owner_id            BIGINT       NULL,
    name                VARCHAR(80)  NOT NULL,
    section             VARCHAR(20)  NOT NULL,
    style               VARCHAR(40)  NOT NULL,
    size_min_m          DOUBLE       NOT NULL,
    size_max_m          DOUBLE       NOT NULL,
    footprint_cells_w   INT          NOT NULL,
    footprint_cells_h   INT          NOT NULL,
    brush_spacing       DOUBLE       NULL,
    current_revision_id BIGINT       NULL,
    created_at          TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uq_map_asset_key UNIQUE (logical_key)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
CREATE INDEX ix_map_asset_owner ON map_asset (owner_id, section);

CREATE TABLE map_asset_revision (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    asset_id      BIGINT       NOT NULL,
    number        INT          NOT NULL,
    file_key      VARCHAR(80)  NOT NULL,
    file_type     VARCHAR(10)  NOT NULL,
    thumbnail_key VARCHAR(80)  NULL,
    content_hash  VARCHAR(64)  NOT NULL,
    created_at    TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_map_asset_revision_asset FOREIGN KEY (asset_id) REFERENCES map_asset (id) ON DELETE CASCADE,
    CONSTRAINT uq_map_asset_revision UNIQUE (asset_id, number)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

ALTER TABLE map_asset ADD CONSTRAINT fk_map_asset_current_revision
    FOREIGN KEY (current_revision_id) REFERENCES map_asset_revision (id) ON DELETE SET NULL;

-- Map type filter: an asset fits several map types (a well in a town and in a ruin).
CREATE TABLE map_asset_map_type (
    asset_id BIGINT      NOT NULL,
    map_type VARCHAR(20) NOT NULL,
    PRIMARY KEY (asset_id, map_type),
    CONSTRAINT fk_map_asset_map_type FOREIGN KEY (asset_id) REFERENCES map_asset (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Biome of terrain assets. Only the generator uses it; the editor shows at most a hint.
CREATE TABLE map_asset_biome (
    asset_id BIGINT      NOT NULL,
    biome    VARCHAR(20) NOT NULL,
    PRIMARY KEY (asset_id, biome),
    CONSTRAINT fk_map_asset_biome FOREIGN KEY (asset_id) REFERENCES map_asset (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Order of the assets in the library, per user and section (drag and drop).
CREATE TABLE map_asset_sort_order (
    user_id    BIGINT      NOT NULL,
    asset_id   BIGINT      NOT NULL,
    section    VARCHAR(20) NOT NULL,
    sort_index INT         NOT NULL,
    PRIMARY KEY (user_id, asset_id),
    CONSTRAINT fk_map_asset_sort_order FOREIGN KEY (asset_id) REFERENCES map_asset (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
