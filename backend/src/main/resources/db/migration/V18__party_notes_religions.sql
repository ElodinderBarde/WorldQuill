-- World tree: parties with an info note; player characters with a note and a backstory (both World notes).
-- Factions get a kind: POLITICAL (settlements belong to it) or RELIGIOUS (own section with its clans).
ALTER TABLE party
    ADD COLUMN note_id BIGINT NULL,
    ADD UNIQUE KEY uq_party_note (note_id),
    ADD CONSTRAINT fk_party_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;

ALTER TABLE player_character
    ADD COLUMN note_id BIGINT NULL,
    ADD COLUMN backstory_note_id BIGINT NULL,
    ADD UNIQUE KEY uq_player_character_note (note_id),
    ADD UNIQUE KEY uq_player_character_backstory (backstory_note_id),
    ADD CONSTRAINT fk_player_character_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_player_character_backstory FOREIGN KEY (backstory_note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;

ALTER TABLE faction
    ADD COLUMN kind VARCHAR(20) NOT NULL DEFAULT 'POLITICAL',
    ADD CONSTRAINT ck_faction_kind CHECK (kind IN ('POLITICAL', 'RELIGIOUS'));
