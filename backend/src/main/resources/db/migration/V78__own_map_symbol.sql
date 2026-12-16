-- Own symbols of the map markers, uploaded per user (PNG or WebP; the browser turns an SVG into PNG).
-- A marker stores the flag "eigen:<symbol_key>"; the key stays the same after a backup import, the id not.
CREATE TABLE own_map_symbol (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT       NOT NULL,
    symbol_key VARCHAR(20)  NOT NULL,
    name       VARCHAR(60)  NOT NULL,
    image_key  VARCHAR(100) NOT NULL,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_own_map_symbol_key (owner_id, symbol_key),
    CONSTRAINT fk_own_map_symbol_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
