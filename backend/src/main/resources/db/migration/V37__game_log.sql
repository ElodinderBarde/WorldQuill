-- Game log: what happened in the sessions. Automatic entries (combat end, reputation, item transfer,
-- quest status) and manual free text. campaign_id NULL: the action had no world (e.g. old data).
CREATE TABLE game_log_entry (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id    BIGINT       NOT NULL,
    campaign_id INT          NULL,
    created_at  DATETIME(6)  NOT NULL,
    kind        VARCHAR(20)  NOT NULL,
    text        VARCHAR(500) NOT NULL,
    PRIMARY KEY (id),
    KEY ix_game_log_entry_owner_time (owner_id, created_at),
    KEY ix_game_log_entry_campaign (campaign_id),
    CONSTRAINT fk_game_log_entry_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_game_log_entry_campaign FOREIGN KEY (campaign_id) REFERENCES campaign (campaign_ID) ON DELETE CASCADE,
    CONSTRAINT ck_game_log_entry_kind CHECK (kind IN ('MANUAL', 'COMBAT_END', 'REPUTATION', 'ITEM_TRANSFER', 'QUEST_STATUS'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
