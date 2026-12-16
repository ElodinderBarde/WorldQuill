-- Images of the Markdown texts of a user. A text embeds an image by its name: ![[name.webp]].
-- The content lies in the image storage under image_key (like gallery_image).
CREATE TABLE note_image (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT       NOT NULL,
    file_name  VARCHAR(120) NOT NULL,
    image_key  VARCHAR(100) NOT NULL,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_note_image_name (owner_id, file_name),
    CONSTRAINT fk_note_image_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
