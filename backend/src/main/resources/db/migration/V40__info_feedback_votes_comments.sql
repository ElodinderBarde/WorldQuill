-- Tab "Info": page tag, "seen" flag of the operator, upvotes of users and comments of the operator.
-- Like info_feedback, these tables have no owner_id: every logged-in user sees the same content.

-- page: optional tag of the page the entry is about (enum FeedbackPage). NULL = general.
ALTER TABLE info_feedback
    ADD COLUMN page VARCHAR(30) NULL AFTER kind,
    ADD COLUMN seen BOOLEAN     NOT NULL DEFAULT FALSE AFTER text;

-- One vote per user and entry. Deleting the entry or the user deletes the vote.
CREATE TABLE info_feedback_vote (
    feedback_id BIGINT NOT NULL,
    user_id     BIGINT NOT NULL,
    PRIMARY KEY (feedback_id, user_id),
    KEY idx_info_feedback_vote_user (user_id),
    CONSTRAINT fk_info_feedback_vote_entry FOREIGN KEY (feedback_id) REFERENCES info_feedback (id) ON DELETE CASCADE,
    CONSTRAINT fk_info_feedback_vote_user FOREIGN KEY (user_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Answers of the operator to an entry, oldest first.
CREATE TABLE info_feedback_comment (
    id          BIGINT        NOT NULL AUTO_INCREMENT,
    feedback_id BIGINT        NOT NULL,
    author_id   BIGINT        NOT NULL,
    text        VARCHAR(2000) NOT NULL,
    created_at  DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    KEY idx_info_feedback_comment_entry (feedback_id, created_at),
    CONSTRAINT fk_info_feedback_comment_entry FOREIGN KEY (feedback_id) REFERENCES info_feedback (id) ON DELETE CASCADE,
    CONSTRAINT fk_info_feedback_comment_author FOREIGN KEY (author_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
