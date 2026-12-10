-- Map Maker: what publishing created for a building stamp of a live map (marker on the place map, shop, staff).
-- Publishing again moves the marker of the same stamp instead of creating a second one. No foreign keys to
-- marker and shop: the user may delete them in RealmQuill; publishing then checks whether they still exist.
CREATE TABLE drawn_map_publication_link (
    id           BIGINT      NOT NULL AUTO_INCREMENT,
    map_id       BIGINT      NOT NULL,
    element_id   VARCHAR(64) NOT NULL,
    marker_id    INT         NULL,
    shop_id      INT         NULL,
    shop_type_id BIGINT      NULL,
    staffed      BOOLEAN     NOT NULL DEFAULT FALSE,
    PRIMARY KEY (id),
    UNIQUE KEY uq_publication_link (map_id, element_id),
    CONSTRAINT fk_publication_link_map FOREIGN KEY (map_id) REFERENCES drawn_map (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
