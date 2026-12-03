-- Image content in the database (adapter DatabaseImageStorage). Only for the images of the standard themes:
-- few shared images that must come with every deploy, without an own volume.
-- Portraits, gallery and chat stay in the folder (FileSystemImageStorage), so the dumps stay small.
-- LONGBLOB: the limit is set in app.themes.image-max-size; a larger limit needs no migration.
CREATE TABLE image_blob (
    image_key  VARCHAR(100) NOT NULL,
    media_type VARCHAR(30)  NOT NULL,
    content    LONGBLOB     NOT NULL,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (image_key)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Ready-made themes, the same for all users (no tenant). Source: backend resources/themes, the
-- StandardThemeSeeder writes them at every start. content_hash detects changed theme files.
-- image_source_url: link from the theme file; image_key: downloaded copy in the ImageStorage (null = not yet).
CREATE TABLE standard_theme (
    id               INT           NOT NULL AUTO_INCREMENT,
    name             VARCHAR(60)   NOT NULL,
    sort_order       INT           NOT NULL,
    values_json      MEDIUMTEXT    NOT NULL,
    content_hash     CHAR(64)      NOT NULL,
    image_source_url VARCHAR(1000) NULL,
    image_key        VARCHAR(100)  NULL,
    updated_at       DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_standard_theme_name (name)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
