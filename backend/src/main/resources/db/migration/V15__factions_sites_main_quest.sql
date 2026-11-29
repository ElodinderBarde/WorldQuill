-- Political factions above settlements and clans, other places (neither city nor village), main quests.
-- No existing data changes: the DM assigns settlements and clans to the new factions himself.

-- Faction of a campaign (for example a confederation or a kingdom). The government type is optional.
CREATE TABLE faction (
    id                 INT          NOT NULL AUTO_INCREMENT,
    owner_id           BIGINT       NOT NULL,
    campaign_id        INT          NOT NULL,
    name               VARCHAR(50)  NOT NULL,
    government_type_id INT          NULL,
    note_id            BIGINT       NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_faction_campaign_name (campaign_id, name),
    UNIQUE KEY uq_faction_note (note_id),
    CONSTRAINT fk_faction_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_faction_campaign FOREIGN KEY (campaign_id) REFERENCES campaign (campaign_Id) ON DELETE CASCADE,
    CONSTRAINT fk_faction_government FOREIGN KEY (government_type_id) REFERENCES government_type (id) ON DELETE SET NULL,
    CONSTRAINT fk_faction_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Other place: neither city nor village (ruin, fortress, dungeon ...). Like city and village it has a location.
CREATE TABLE site (
    id        INT          NOT NULL AUTO_INCREMENT,
    owner_id  BIGINT       NOT NULL,
    name      VARCHAR(50)  NOT NULL,
    site_kind VARCHAR(50)  NULL,
    note_id   BIGINT       NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_site_owner_name (owner_id, name),
    UNIQUE KEY uq_site_note (note_id),
    CONSTRAINT fk_site_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_site_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

ALTER TABLE location
    ADD COLUMN site_id INT NULL,
    ADD COLUMN faction_id INT NULL,
    ADD UNIQUE KEY uq_location_site (site_id),
    ADD CONSTRAINT fk_location_site FOREIGN KEY (site_id) REFERENCES site (id),
    ADD CONSTRAINT fk_location_faction FOREIGN KEY (faction_id) REFERENCES faction (id) ON DELETE SET NULL;

ALTER TABLE npc_clan
    ADD COLUMN faction_id INT NULL,
    ADD CONSTRAINT fk_npc_clan_faction FOREIGN KEY (faction_id) REFERENCES faction (id) ON DELETE SET NULL;

ALTER TABLE quest
    ADD COLUMN is_main_quest TINYINT(1) NOT NULL DEFAULT 0;
