-- Color of a map marker: key of the fixed palette of the frontend (for example "red"); null = color of the theme.
-- The backend checks only the form of the key, so the palette can change without a migration.
ALTER TABLE map_marker ADD COLUMN color VARCHAR(20) NULL;

-- Clan of a marker (for example a clan house): the map shows the crest of the clan when there is one.
ALTER TABLE map_marker ADD COLUMN clan_id INT NULL,
    ADD CONSTRAINT fk_map_marker_clan FOREIGN KEY (clan_id) REFERENCES npc_clan (id) ON DELETE SET NULL;
