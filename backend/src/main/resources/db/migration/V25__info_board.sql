-- Tab "Info": texts of the operator (for example "In Arbeit") and feedback of all users.
-- Both tables have no owner_id: every logged-in user sees the same content (no tenant separation).

CREATE TABLE info_text (
    text_key   VARCHAR(30) NOT NULL,
    content    MEDIUMTEXT  NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (text_key)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Suggestions and bug reports. Deleting a user deletes the entries of this user.
CREATE TABLE info_feedback (
    id         BIGINT        NOT NULL AUTO_INCREMENT,
    author_id  BIGINT        NOT NULL,
    kind       VARCHAR(20)   NOT NULL,
    text       VARCHAR(2000) NOT NULL,
    created_at DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    KEY idx_info_feedback_created (created_at),
    CONSTRAINT fk_info_feedback_author FOREIGN KEY (author_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
