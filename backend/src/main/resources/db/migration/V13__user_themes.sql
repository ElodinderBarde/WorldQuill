-- Own themes of a user (settings dialog "Speichern"): name and the changed CSS values as JSON.
-- The values can contain a background image as data URL (up to about 4 MB), so the column is MEDIUMTEXT.
CREATE TABLE user_theme (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id    BIGINT       NOT NULL,
    name        VARCHAR(60)  NOT NULL,
    values_json MEDIUMTEXT   NOT NULL,
    updated_at  DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_theme_owner_name (owner_id, name),
    CONSTRAINT fk_user_theme_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
