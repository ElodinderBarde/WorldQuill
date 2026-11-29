-- Markers on the map of a location (city, village, other place). The position is a share of the image
-- (0 = left/top edge, 1 = right/bottom edge), so it fits every display size and every image shape.
-- flag: letter of a flag symbol (a ... z, the same symbols as the NPC flags); null = plain pin.
CREATE TABLE map_marker (
    id          INT          NOT NULL AUTO_INCREMENT,
    owner_id    BIGINT       NOT NULL,
    location_id INT          NOT NULL,
    pos_x       DOUBLE       NOT NULL,
    pos_y       DOUBLE       NOT NULL,
    label       VARCHAR(60)  NOT NULL,
    flag        CHAR(1)      NULL,
    shop_id     INT          NULL,
    npc_id      INT          NULL,
    note_id     BIGINT       NULL,
    PRIMARY KEY (id),
    KEY ix_map_marker_location (location_id),
    UNIQUE KEY uq_map_marker_note (note_id),
    CONSTRAINT ck_map_marker_position CHECK (pos_x BETWEEN 0 AND 1 AND pos_y BETWEEN 0 AND 1),
    CONSTRAINT fk_map_marker_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_map_marker_location FOREIGN KEY (location_id) REFERENCES location (id) ON DELETE CASCADE,
    CONSTRAINT fk_map_marker_shop FOREIGN KEY (shop_id) REFERENCES shop (shop_ID) ON DELETE SET NULL,
    CONSTRAINT fk_map_marker_npc FOREIGN KEY (npc_id) REFERENCES npc (id) ON DELETE SET NULL,
    CONSTRAINT fk_map_marker_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
