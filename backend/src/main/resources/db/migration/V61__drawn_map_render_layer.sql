-- Map Maker: picture of a live map per layer instead of one picture (V60). The place map of the world slice
-- stacks the pictures and lets the user hide single layers (passages, caves). The old single picture is not
-- converted: the editor renders the layers again when it opens the live map.
ALTER TABLE drawn_map DROP COLUMN render_key;

CREATE TABLE drawn_map_render_layer (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    map_id            BIGINT       NOT NULL,
    layer_key         VARCHAR(64)  NOT NULL,
    name              VARCHAR(120) NOT NULL,
    kind              VARCHAR(20)  NOT NULL,
    level             INT          NOT NULL,
    sort_order        INT          NOT NULL,
    hidden_by_default BOOLEAN      NOT NULL,
    file_key          VARCHAR(80)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_render_layer (map_id, layer_key),
    CONSTRAINT fk_render_layer_map FOREIGN KEY (map_id) REFERENCES drawn_map (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
