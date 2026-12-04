-- Layers of the map per user: a named group of markers and zones (for example "Politik", "Handel", "Geheimnisse").
-- A layer applies to every map of the user; the frontend shows or hides each layer.
-- layer_id NULL: the marker or zone has no layer. Deleting a layer keeps its markers and zones (SET NULL).
CREATE TABLE map_layer (
    id       INT         NOT NULL AUTO_INCREMENT,
    owner_id BIGINT      NOT NULL,
    name     VARCHAR(40) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_map_layer_name (owner_id, name),
    CONSTRAINT fk_map_layer_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

ALTER TABLE map_marker
    ADD COLUMN layer_id INT NULL,
    ADD CONSTRAINT fk_map_marker_layer FOREIGN KEY (layer_id) REFERENCES map_layer (id) ON DELETE SET NULL;

ALTER TABLE map_zone
    ADD COLUMN layer_id INT NULL,
    ADD CONSTRAINT fk_map_zone_layer FOREIGN KEY (layer_id) REFERENCES map_layer (id) ON DELETE SET NULL;
