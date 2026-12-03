-- Times of day: fixed parts MORNING, NOON, EVENING, NIGHT.
-- The current time of day belongs to the campaign (world); a new day starts with the morning.
ALTER TABLE campaign
    ADD COLUMN time_of_day VARCHAR(10) NOT NULL DEFAULT 'MORNING',
    ADD CONSTRAINT ck_campaign_time_of_day CHECK (time_of_day IN ('MORNING', 'NOON', 'EVENING', 'NIGHT'));

-- Daily routine of an NPC: where it stays at each time of day.
-- location_id NULL with a position: only a note (e.g. "unterwegs"). No row: no entry for this time of day.
-- position: free text inside the place, e.g. "an der Theke".
CREATE TABLE npc_day_location (
    id          INT          NOT NULL AUTO_INCREMENT,
    owner_id    BIGINT       NOT NULL,
    npc_id      INT          NOT NULL,
    time_of_day VARCHAR(10)  NOT NULL,
    location_id INT          NULL,
    position    VARCHAR(100) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_npc_day_location (npc_id, time_of_day),
    KEY ix_npc_day_location_location (location_id),
    CONSTRAINT fk_npc_day_location_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_npc_day_location_npc FOREIGN KEY (npc_id) REFERENCES npc (id) ON DELETE CASCADE,
    CONSTRAINT fk_npc_day_location_location FOREIGN KEY (location_id) REFERENCES location (id) ON DELETE SET NULL,
    CONSTRAINT ck_npc_day_location_time CHECK (time_of_day IN ('MORNING', 'NOON', 'EVENING', 'NIGHT'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
