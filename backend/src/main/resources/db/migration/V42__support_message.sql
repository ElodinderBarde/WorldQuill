-- Support messages between the operator (ADMIN) and one user, for example a question about a feedback entry.
-- user_id names the conversation: the user on the other side of the operator. All admins share the operator side.
-- from_admin: TRUE = written by an admin to the user, FALSE = written by the user to the operator.
-- read_at: when the other side opened the conversation; NULL = unread.
-- No owner_id: the operator reads the messages of every user (like info_feedback, no tenant separation).
-- Deleting a user deletes the conversation; a deleted author leaves the message without author.
CREATE TABLE support_message (
    id         BIGINT        NOT NULL AUTO_INCREMENT,
    user_id    BIGINT        NOT NULL,
    author_id  BIGINT        NULL,
    from_admin BOOLEAN       NOT NULL,
    text       VARCHAR(2000) NOT NULL,
    created_at DATETIME(6)   NOT NULL,
    read_at    DATETIME(6)   NULL,
    PRIMARY KEY (id),
    KEY ix_support_message_user (user_id, id),
    KEY ix_support_message_unread (from_admin, read_at),
    CONSTRAINT fk_support_message_user FOREIGN KEY (user_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_support_message_author FOREIGN KEY (author_id) REFERENCES app_users (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
