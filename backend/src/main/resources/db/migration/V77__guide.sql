-- Guide of the application (FAQ and description of the pages): one text for all users, only ADMIN edits it.
-- folder_path: folders of the page, separated by "/" ("01. Seiten/1. Spiel"); '' = top level.
-- The first start fills the table from the resource folder guide/ (only while the table is empty).
CREATE TABLE guide_page (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    folder_path VARCHAR(400) NOT NULL DEFAULT '',
    title       VARCHAR(200) NOT NULL,
    content     MEDIUMTEXT   NOT NULL,
    updated_at  DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_guide_page_path_title (folder_path, title)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- A user who hides the guide in his notes tree has one row here.
CREATE TABLE user_guide_hidden (
    id       BIGINT NOT NULL AUTO_INCREMENT,
    owner_id BIGINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_guide_hidden_owner (owner_id),
    CONSTRAINT fk_user_guide_hidden_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
