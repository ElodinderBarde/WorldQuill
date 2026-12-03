-- Filter groups of the map per user: a named set of marker symbols (for example "Einkaufen" = taverne, bogner).
-- flags: JSON array of flag keys, the same keys as map_marker.flag. The groups apply to every map of the user.
CREATE TABLE map_filter_group (
    id       INT         NOT NULL AUTO_INCREMENT,
    owner_id BIGINT      NOT NULL,
    name     VARCHAR(40) NOT NULL,
    flags    JSON        NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_map_filter_group_name (owner_id, name),
    CONSTRAINT fk_map_filter_group_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
