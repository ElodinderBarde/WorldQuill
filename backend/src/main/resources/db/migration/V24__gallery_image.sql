-- Images of an entity: pictures of a monster, interior of a shop, crest of a clan, uploaded map of a place.
-- The content lies in the ImageStorage (folder IMAGE_DIRECTORY); the table holds only the key.
-- subject + subject_id point to the entity without foreign key, because the subject type varies;
-- the use case deletes the images together with their entity where it matters.
CREATE TABLE gallery_image (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT       NOT NULL,
    subject    VARCHAR(30)  NOT NULL,
    subject_id INT          NOT NULL,
    caption    VARCHAR(200) NULL,
    image_key  VARCHAR(100) NOT NULL,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_gallery_image_subject (owner_id, subject, subject_id),
    CONSTRAINT fk_gallery_image_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
