-- Chat of a game session: players join with a code and a name (no user account), the DM sends text and images.
-- Tokens of the participants are stored only as SHA-256 hash. A message without recipient rows goes to all.
CREATE TABLE chat_session (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT       NOT NULL,
    name       VARCHAR(100) NOT NULL,
    join_code  VARCHAR(12)  NOT NULL,
    closed     TINYINT(1)   NOT NULL DEFAULT 0,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_chat_session_code (join_code),
    CONSTRAINT fk_chat_session_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE chat_participant (
    id          BIGINT      NOT NULL AUTO_INCREMENT,
    session_id  BIGINT      NOT NULL,
    name        VARCHAR(40) NOT NULL,
    token_hash  CHAR(64)    NOT NULL,
    game_master TINYINT(1)  NOT NULL DEFAULT 0,
    joined_at   DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_chat_participant_token (token_hash),
    UNIQUE KEY uq_chat_participant_name (session_id, name),
    CONSTRAINT fk_chat_participant_session FOREIGN KEY (session_id) REFERENCES chat_session (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE chat_message (
    id         BIGINT        NOT NULL AUTO_INCREMENT,
    session_id BIGINT        NOT NULL,
    sender_id  BIGINT        NOT NULL,
    text       VARCHAR(2000) NULL,
    image_key  VARCHAR(100)  NULL,
    created_at DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    KEY idx_chat_message_session (session_id, id),
    CONSTRAINT fk_chat_message_session FOREIGN KEY (session_id) REFERENCES chat_session (id) ON DELETE CASCADE,
    CONSTRAINT fk_chat_message_sender FOREIGN KEY (sender_id) REFERENCES chat_participant (id) ON DELETE CASCADE,
    CONSTRAINT ck_chat_message_content CHECK (text IS NOT NULL OR image_key IS NOT NULL)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE chat_message_recipient (
    message_id     BIGINT NOT NULL,
    participant_id BIGINT NOT NULL,
    PRIMARY KEY (message_id, participant_id),
    CONSTRAINT fk_chat_recipient_message FOREIGN KEY (message_id) REFERENCES chat_message (id) ON DELETE CASCADE,
    CONSTRAINT fk_chat_recipient_participant FOREIGN KEY (participant_id) REFERENCES chat_participant (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
