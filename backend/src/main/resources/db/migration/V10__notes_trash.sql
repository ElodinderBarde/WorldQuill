-- Recycle bin of the notes: a deleted free note or folder (with its sub-folders and notes) is kept here
-- as JSON snapshot for 24 hours and can be restored. Entity notes (NPC, shop ...) never come here.
-- parent_folder_id has no foreign key on purpose: the folder of origin can be deleted later;
-- then the restore uses the root folder of the user.
CREATE TABLE notes_trash_item (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    user_id          BIGINT       NOT NULL,
    item_type        VARCHAR(10)  NOT NULL,
    title            VARCHAR(255) NOT NULL,
    note_count       INT          NOT NULL DEFAULT 0,
    parent_folder_id BIGINT       NULL,
    payload          MEDIUMTEXT   NOT NULL,
    deleted_at       DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY ix_notes_trash_user_deleted (user_id, deleted_at),
    CONSTRAINT fk_notes_trash_user FOREIGN KEY (user_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
