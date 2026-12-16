-- The party has met the NPC (button "Getroffen" on the home page). The dashboard counts these NPCs.
ALTER TABLE npc ADD COLUMN met BOOLEAN NOT NULL DEFAULT FALSE;

-- Counters of the dashboard: manual figures (sessions, dead players), figures of the combat tracker (defeated
-- enemies, monsters) and manual corrections of the counted figures. The value of a figure is the sum of its rows.
-- campaign_id NULL: figure over all worlds of the user (notes have no world).
CREATE TABLE dashboard_counter (
    id          BIGINT      NOT NULL AUTO_INCREMENT,
    owner_id    BIGINT      NOT NULL,
    campaign_id INT         NULL,
    figure      VARCHAR(30) NOT NULL,
    amount      INT         NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY ix_dashboard_counter_owner (owner_id, campaign_id),
    CONSTRAINT fk_dashboard_counter_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_dashboard_counter_campaign FOREIGN KEY (campaign_id) REFERENCES campaign (campaign_ID) ON DELETE CASCADE,
    CONSTRAINT ck_dashboard_counter_figure CHECK (figure IN ('QUESTS_ACTIVE', 'QUESTS_DONE', 'ENEMIES_DEFEATED',
        'PLAYERS_DIED', 'SESSIONS', 'ITEMS_HANDED_OUT', 'MONSTERS_FOUGHT', 'NPCS_MET', 'NOTES', 'NOTE_WORDS'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
