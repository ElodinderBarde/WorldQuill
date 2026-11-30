-- Core clan of a faction (merged clan: its roles and NPCs stand directly under the faction),
-- own note folders of a faction, reputation with factions.

ALTER TABLE faction
    ADD COLUMN core_clan_id INT NULL,
    ADD UNIQUE KEY uq_faction_core_clan (core_clan_id),
    ADD CONSTRAINT fk_faction_core_clan FOREIGN KEY (core_clan_id) REFERENCES npc_clan (id) ON DELETE SET NULL;

-- A folder with faction_id (and without parent) belongs to the faction: the World tree shows it under the faction.
-- When the faction is deleted, the folder stays with its notes and appears under the own notes.
ALTER TABLE worldnotes_folder
    ADD COLUMN faction_id INT NULL,
    ADD KEY ix_worldnotes_folder_faction (faction_id),
    ADD CONSTRAINT fk_worldnotes_folder_faction FOREIGN KEY (faction_id) REFERENCES faction (id) ON DELETE SET NULL;

-- Reputation with a faction (in addition to the clans). The old text column "faction" is the legacy party text.
ALTER TABLE reputation
    ADD COLUMN faction_id INT NULL,
    ADD KEY ix_reputation_faction (faction_id),
    ADD CONSTRAINT fk_reputation_faction FOREIGN KEY (faction_id) REFERENCES faction (id) ON DELETE CASCADE;
