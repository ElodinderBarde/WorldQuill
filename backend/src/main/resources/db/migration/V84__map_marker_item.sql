-- Items at a marker of a map (for example a hidden object or a find spot). Only the game master sees them.
-- The marker owns the rows: deleting the marker or the item removes them.
CREATE TABLE map_marker_item (
    id        INT          NOT NULL AUTO_INCREMENT,
    owner_id  BIGINT       NOT NULL,
    marker_id INT          NOT NULL,
    item_id   INT          NOT NULL,
    quantity  INT          NOT NULL DEFAULT 1,
    note      VARCHAR(200) NULL,
    PRIMARY KEY (id),
    KEY idx_map_marker_item_marker (marker_id),
    KEY idx_map_marker_item_item (item_id),
    CONSTRAINT fk_map_marker_item_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_map_marker_item_marker FOREIGN KEY (marker_id) REFERENCES map_marker (id) ON DELETE CASCADE,
    CONSTRAINT fk_map_marker_item_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
