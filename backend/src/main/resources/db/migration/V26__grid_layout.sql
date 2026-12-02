-- Grid layout of a page per user (for example the home page). positions: JSON list of { id, x, y, w, h }.
-- One row per user and page; a missing row means the default layout of the page.
CREATE TABLE grid_layout (
    id         BIGINT      NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT      NOT NULL,
    page       VARCHAR(30) NOT NULL,
    positions  JSON        NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_grid_layout_page (owner_id, page),
    CONSTRAINT fk_grid_layout_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
